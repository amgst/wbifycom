import { doc, getDoc, runTransaction } from 'firebase/firestore';
import { db } from './firebase';
import { Subweb, subwebs as defaultSubwebs } from '../data/subwebsData';

// The whole list lives in one document so its order is explicit. It sits in
// `settings` because that collection is already public-read / admin-write in
// firestore.rules.
const subwebsRef = () => doc(db, 'settings', 'subwebs');

/** The list saved from the admin, or null if nothing has been saved yet. */
export const getSavedSubwebs = async (): Promise<Subweb[] | null> => {
    const snapshot = await getDoc(subwebsRef());
    return snapshot.exists() ? ((snapshot.data().sites ?? []) as Subweb[]) : null;
};

/** The saved list, or the built-in one until the admin saves a first change. */
export const getSubwebs = async (): Promise<Subweb[]> => (await getSavedSubwebs()) ?? defaultSubwebs;

/** Applies a change to the latest saved list, so a stale tab can't overwrite newer edits. */
export const changeSubwebs = (change: (current: Subweb[]) => Subweb[]): Promise<Subweb[]> =>
    runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(subwebsRef());
        const current = snapshot.exists() ? ((snapshot.data().sites ?? []) as Subweb[]) : defaultSubwebs;
        const next = change(current);
        transaction.set(subwebsRef(), { sites: next });
        return next;
    });
