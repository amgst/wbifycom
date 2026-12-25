import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Edit2, Eye, EyeOff, ExternalLink, Loader2, Plus, Save, Search, Trash2, X } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { Subweb, SubwebCategory, SUBWEB_ACCENTS, SUBWEB_CATEGORIES, parseSubdomain, subwebUrl } from '../../data/subwebsData';
import { changeSubwebs, getSubwebs } from '../../lib/subwebsService';

interface FormState {
    /** Subdomain of the site being edited, or null when adding a new one. */
    original: string | null;
    address: string;
    name: string;
    tagline: string;
    category: SubwebCategory;
    accent: string;
    livePreview: boolean;
    visible: boolean;
    position: number;
}

class SubwebError extends Error {}

const indexOfSite = (list: Subweb[], subdomain: string) => {
    const index = list.findIndex(s => s.subdomain === subdomain);
    if (index === -1) throw new SubwebError('This site is no longer in the list. Reload the page and try again.');
    return index;
};

const inputClass = 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none';
const labelClass = 'block text-sm font-medium text-gray-700 mb-1';

const AdminSubwebs: React.FC = () => {
    const [sites, setSites] = useState<Subweb[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [form, setForm] = useState<FormState | null>(null);

    useEffect(() => {
        getSubwebs()
            .then(setSites)
            .catch((err) => {
                console.error('Error fetching subwebs:', err);
                setError('Could not load the subwebs. Reload the page to try again.');
            })
            .finally(() => setIsLoading(false));
    }, []);

    const save = async (change: (current: Subweb[]) => Subweb[]): Promise<boolean> => {
        setIsSaving(true);
        setError('');
        try {
            setSites(await changeSubwebs(change));
            return true;
        } catch (err) {
            console.error('Error saving subwebs:', err);
            setError(err instanceof SubwebError ? err.message : 'Could not save the change. Please try again.');
            return false;
        } finally {
            setIsSaving(false);
        }
    };

    const openForm = (site?: Subweb) => {
        setError('');
        setForm({
            original: site?.subdomain ?? null,
            address: site?.subdomain ?? '',
            name: site?.name ?? '',
            tagline: site?.tagline ?? '',
            category: site?.category ?? 'Tools',
            accent: site?.accent ?? SUBWEB_ACCENTS[0],
            livePreview: site?.embeddable !== false,
            visible: !site?.hidden,
            position: site ? sites.indexOf(site) + 1 : sites.length + 1,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form) return;

        const subdomain = parseSubdomain(form.address);
        if (!subdomain) {
            setError('Enter a wbify.com subdomain, such as "pizza" or "https://pizza.wbify.com".');
            return;
        }
        const site: Subweb = {
            subdomain,
            name: form.name.trim(),
            tagline: form.tagline.trim(),
            category: form.category,
            accent: form.accent,
            embeddable: form.livePreview,
            hidden: !form.visible,
        };

        const saved = await save((current) => {
            const rest = [...current];
            if (form.original) rest.splice(indexOfSite(rest, form.original), 1);
            if (rest.some(s => s.subdomain === subdomain)) {
                throw new SubwebError(`${subdomain}.wbify.com is already in the list.`);
            }
            rest.splice(form.position - 1, 0, site);
            return rest;
        });
        if (saved) setForm(null);
    };

    const handleDelete = (site: Subweb) => {
        if (!window.confirm(`Remove ${site.name} from the Subwebs page? The website itself is not affected.`)) return;
        void save((current) => {
            indexOfSite(current, site.subdomain);
            return current.filter(s => s.subdomain !== site.subdomain);
        });
    };

    const toggleHidden = (site: Subweb) => save((current) => {
        const next = [...current];
        const index = indexOfSite(next, site.subdomain);
        next[index] = { ...next[index], hidden: !site.hidden };
        return next;
    });

    const move = (site: Subweb, step: 1 | -1) => save((current) => {
        const next = [...current];
        const from = indexOfSite(next, site.subdomain);
        const [moved] = next.splice(from, 1);
        next.splice(Math.max(0, from + step), 0, moved);
        return next;
    });

    const term = search.trim().toLowerCase();
    const visibleSites = sites.filter(s =>
        [s.name, s.subdomain, s.tagline, s.category].some(text => text.toLowerCase().includes(term))
    );
    const errorBox = error && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
    );
    const iconButton = 'p-2 rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-slate-900 disabled:opacity-30 disabled:pointer-events-none';

    return (
        <AdminLayout>
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Manage Subwebs</h1>
                    <p className="text-gray-500">
                        Sites shown on the <a href="/subwebs" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Subwebs page</a>, in this order. The first one is shown large.
                    </p>
                </div>
                <button
                    onClick={() => openForm()}
                    disabled={isLoading || isSaving || (sites.length === 0 && !!error)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                    <Plus size={18} /> Add Subweb
                </button>
            </div>

            {!form && errorBox}

            {form && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div role="dialog" aria-modal="true" aria-labelledby="subweb-form-title" className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-full overflow-y-auto">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 id="subweb-form-title" className="text-lg font-bold text-slate-900">{form.original ? 'Edit Subweb' : 'Add Subweb'}</h3>
                            <button type="button" aria-label="Close" onClick={() => setForm(null)} className="text-gray-400 hover:text-slate-900">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {errorBox}
                            <div>
                                <label htmlFor="subweb-address" className={labelClass}>Link</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        id="subweb-address"
                                        type="text"
                                        required
                                        placeholder="pizza"
                                        value={form.address}
                                        onChange={e => setForm({ ...form, address: e.target.value })}
                                        onBlur={() => setForm({ ...form, address: parseSubdomain(form.address) ?? form.address })}
                                        className={inputClass}
                                    />
                                    <span className="text-gray-500">.wbify.com</span>
                                </div>
                            </div>
                            <div>
                                <label htmlFor="subweb-name" className={labelClass}>Name</label>
                                <input id="subweb-name" type="text" required pattern=".*\S.*" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputClass} />
                            </div>
                            <div>
                                <label htmlFor="subweb-tagline" className={labelClass}>Short description</label>
                                <input id="subweb-tagline" type="text" required value={form.tagline} onChange={e => setForm({ ...form, tagline: e.target.value })} className={inputClass} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="subweb-category" className={labelClass}>Category</label>
                                    <select id="subweb-category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value as SubwebCategory })} className={inputClass}>
                                        {SUBWEB_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="subweb-position" className={labelClass}>Position in the list</label>
                                    <input
                                        id="subweb-position"
                                        type="number"
                                        required
                                        min={1}
                                        max={form.original ? sites.length : sites.length + 1}
                                        value={form.position || ''}
                                        onChange={e => setForm({ ...form, position: Number(e.target.value) })}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                            <fieldset>
                                <legend className={labelClass}>Card colour</legend>
                                <div className="flex flex-wrap gap-2">
                                    {SUBWEB_ACCENTS.map((accent, i) => (
                                        <button
                                            key={accent}
                                            type="button"
                                            aria-label={`Colour ${i + 1}`}
                                            aria-pressed={form.accent === accent}
                                            onClick={() => setForm({ ...form, accent })}
                                            className={`h-7 w-7 rounded-full bg-gradient-to-br ${accent} ${form.accent === accent ? 'ring-2 ring-blue-600 ring-offset-2' : ''}`}
                                        />
                                    ))}
                                </div>
                            </fieldset>
                            <label className="flex items-start gap-3 text-sm text-gray-700">
                                <input type="checkbox" checked={form.livePreview} onChange={e => setForm({ ...form, livePreview: e.target.checked })} className="mt-0.5 h-4 w-4" />
                                <span>Show a live preview of the site. Turn this off if the preview is blank, and the colour is shown instead.</span>
                            </label>
                            <label className="flex items-start gap-3 text-sm text-gray-700">
                                <input type="checkbox" checked={form.visible} onChange={e => setForm({ ...form, visible: e.target.checked })} className="mt-0.5 h-4 w-4" />
                                <span>Show on the Subwebs page</span>
                            </label>
                            <div className="pt-4 flex justify-end gap-3">
                                <button type="button" onClick={() => setForm(null)} className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" disabled={isSaving} className="px-4 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50">
                                    {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} Save
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-100 relative">
                    <Search className="absolute left-7 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="search"
                        aria-label="Search subwebs"
                        placeholder="Search by name, link or category..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-4 font-semibold text-gray-700">Order</th>
                                <th className="px-4 py-4 font-semibold text-gray-700">Site</th>
                                <th className="px-4 py-4 font-semibold text-gray-700">Link</th>
                                <th className="px-4 py-4 font-semibold text-gray-700">Category</th>
                                <th className="px-4 py-4 font-semibold text-gray-700 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {visibleSites.map((site) => {
                                const index = sites.indexOf(site);
                                return (
                                    <tr key={site.subdomain} className={`hover:bg-gray-50 transition-colors ${site.hidden ? 'opacity-60' : ''}`}>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className="inline-block w-6 text-sm text-gray-500">{index + 1}</span>
                                            <button aria-label={`Move ${site.name} up`} disabled={isSaving || !!term || index === 0} onClick={() => move(site, -1)} className={iconButton}><ArrowUp size={16} /></button>
                                            <button aria-label={`Move ${site.name} down`} disabled={isSaving || !!term || index === sites.length - 1} onClick={() => move(site, 1)} className={iconButton}><ArrowDown size={16} /></button>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <span className={`h-8 w-8 shrink-0 rounded-lg bg-gradient-to-br ${site.accent}`} />
                                                <div>
                                                    <p className="font-medium text-slate-900">
                                                        {site.name}
                                                        {site.hidden && <span className="ml-2 rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-700">Hidden</span>}
                                                    </p>
                                                    <p className="text-xs text-gray-500">{site.tagline}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <a href={subwebUrl(site)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline whitespace-nowrap">
                                                {site.subdomain}.wbify.com <ExternalLink size={12} />
                                            </a>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">{site.category}</td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap">
                                            <button aria-label={`${site.hidden ? 'Show' : 'Hide'} ${site.name}`} title={site.hidden ? 'Show on the page' : 'Hide from the page'} disabled={isSaving} onClick={() => toggleHidden(site)} className={iconButton}>
                                                {site.hidden ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                            <button aria-label={`Edit ${site.name}`} title="Edit" disabled={isSaving} onClick={() => openForm(site)} className={iconButton}><Edit2 size={18} /></button>
                                            <button aria-label={`Delete ${site.name}`} title="Delete" disabled={isSaving} onClick={() => handleDelete(site)} className={`${iconButton} hover:text-red-600`}><Trash2 size={18} /></button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {visibleSites.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                        {isLoading ? 'Loading subwebs...' : term ? 'No subwebs match your search.' : 'No subwebs to show.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminSubwebs;
