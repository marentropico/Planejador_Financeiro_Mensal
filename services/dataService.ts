import { db } from "../firebase/config";
import firebase from 'firebase/compat/app';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { INITIAL_CATEGORIES } from '../constants';
import { Category, Entry, Investment, PortfolioAsset, LocalProfileInfo, FinancialGoal } from '../types';

const generateLocalId = () => `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const LOCAL_PROFILES_KEY_LEGACY = 'financial_planner_local_profiles';
const DATA_KEY_PREFIX_LEGACY = 'financial_planner_data_';
const PROFILES_FILENAME = 'profiles.json';
const DATA_FILENAME_PREFIX = 'data_';

export interface DataContainer {
    categories: Category[];
    entries: Entry[];
    investments: Investment[];
    portfolioAssets: PortfolioAsset[];
    financialGoals: FinancialGoal[];
}

export interface DataService {
    initialize(): Promise<DataContainer>;
    addEntry(entryData: Omit<Entry, 'id'>): Promise<Entry>;
    deleteEntry(entryId: string): Promise<void>;
    addCategory(categoryData: Omit<Category, 'id'>): Promise<Category>;
    addRecurringEntries(entriesToAdd: Omit<Entry, 'id'>[]): Promise<Entry[]>;
    deleteAllEntries(): Promise<void>;
    deleteEntriesByRecurringId(recurringId: string): Promise<void>;
    addInvestment(investmentData: Omit<Investment, 'id'>): Promise<Investment>;
    deleteInvestment(investmentId: string): Promise<void>;
    deleteAllInvestments(): Promise<void>;
    addPortfolioAsset(assetData: PortfolioAsset): Promise<PortfolioAsset>;
    deletePortfolioAsset(assetId: string): Promise<void>;
    deleteAllPortfolioAssets(): Promise<void>;
    addFinancialGoal(goalData: Omit<FinancialGoal, 'id'>): Promise<FinancialGoal>;
    deleteFinancialGoal(goalId: string): Promise<void>;
    updateFinancialGoal(goal: FinancialGoal): Promise<void>;
    deleteAllFinancialGoals(): Promise<void>;
}

export class LocalDataService implements DataService {
    private profileId: string;

    constructor(profileId: string) {
        if (!profileId) {
            throw new Error("LocalDataService requires a profileId.");
        }
        this.profileId = profileId;
    }

    private getProfileDataFilename(): string {
        return `${DATA_FILENAME_PREFIX}${this.profileId}.json`;
    }

    static async getLocalProfiles(): Promise<LocalProfileInfo[]> {
        const legacyProfilesStr = localStorage.getItem(LOCAL_PROFILES_KEY_LEGACY);
        if (legacyProfilesStr) {
            try {
                const localProfiles: LocalProfileInfo[] = JSON.parse(legacyProfilesStr);
                
                await Filesystem.writeFile({
                    path: PROFILES_FILENAME,
                    data: JSON.stringify(localProfiles, null, 2),
                    directory: Directory.Data,
                    encoding: Encoding.UTF8,
                });

                for (const profile of localProfiles) {
                    const legacyData = localStorage.getItem(`${DATA_KEY_PREFIX_LEGACY}${profile.id}`);
                    if (legacyData) {
                        await Filesystem.writeFile({
                            path: `${DATA_FILENAME_PREFIX}${profile.id}.json`,
                            data: legacyData,
                            directory: Directory.Data,
                            encoding: Encoding.UTF8,
                        });
                        localStorage.removeItem(`${DATA_KEY_PREFIX_LEGACY}${profile.id}`);
                    }
                }
                localStorage.removeItem(LOCAL_PROFILES_KEY_LEGACY);
                // Clean up very old keys too
                localStorage.removeItem('financial_planner_data');
                localStorage.removeItem('financial_planner_entries');
                localStorage.removeItem('financial_planner_categories');

                console.log("Migration from localStorage to Filesystem successful.");
                return localProfiles;
            } catch (e) {
                console.error("Error migrating from localStorage to Filesystem:", e);
            }
        }

        try {
            const result = await Filesystem.readFile({
                path: PROFILES_FILENAME,
                directory: Directory.Data,
                encoding: Encoding.UTF8,
            });
            return JSON.parse(result.data as string);
        } catch (e) {
            return []; 
        }
    }

    static async addLocalProfile(name: string): Promise<LocalProfileInfo> {
        const profiles = await LocalDataService.getLocalProfiles();
        if (name.trim().length === 0) {
            throw new Error("Profile name cannot be empty.");
        }
        const newProfile = { id: generateLocalId(), name: name.trim() };
        profiles.push(newProfile);
        await Filesystem.writeFile({
            path: PROFILES_FILENAME,
            data: JSON.stringify(profiles, null, 2),
            directory: Directory.Data,
            encoding: Encoding.UTF8,
        });
        return newProfile;
    }

    static async deleteLocalProfile(profileId: string): Promise<void> {
        let profiles = await LocalDataService.getLocalProfiles();
        profiles = profiles.filter(p => p.id !== profileId);
        await Filesystem.writeFile({
            path: PROFILES_FILENAME,
            data: JSON.stringify(profiles, null, 2),
            directory: Directory.Data,
            encoding: Encoding.UTF8,
        });

        try {
            await Filesystem.deleteFile({
                path: `${DATA_FILENAME_PREFIX}${profileId}.json`,
                directory: Directory.Data,
            });
        } catch (error) {
            console.warn(`Could not delete data file for profile ${profileId}, it may not have existed.`, error);
        }
    }

    private async getData(): Promise<DataContainer> {
        try {
            const result = await Filesystem.readFile({
                path: this.getProfileDataFilename(),
                directory: Directory.Data,
                encoding: Encoding.UTF8,
            });
            const parsed = JSON.parse(result.data as string);
            return {
                categories: parsed.categories || [],
                entries: parsed.entries || [],
                investments: parsed.investments || [],
                portfolioAssets: parsed.portfolioAssets || [],
                financialGoals: parsed.financialGoals || []
            };
        } catch (e) {
            return { categories: [], entries: [], investments: [], portfolioAssets: [], financialGoals: [] };
        }
    }

    private async saveData(data: DataContainer): Promise<void> {
        await Filesystem.writeFile({
            path: this.getProfileDataFilename(),
            data: JSON.stringify(data, null, 2),
            directory: Directory.Data,
            encoding: Encoding.UTF8,
        });
    }

    async initialize(): Promise<DataContainer> {
        let data = await this.getData();
        if (data.categories.length === 0 && data.entries.length === 0) {
            data.categories = INITIAL_CATEGORIES;
            await this.saveData(data);
        }
        return data;
    }

    async addEntry(entryData: Omit<Entry, 'id'>): Promise<Entry> {
        const newEntry: Entry = { ...entryData, id: generateLocalId() };
        const data = await this.getData();
        data.entries.push(newEntry);
        await this.saveData(data);
        return newEntry;
    }

    async deleteEntry(entryId: string): Promise<void> {
        const data = await this.getData();
        data.entries = data.entries.filter(e => e.id !== entryId);
        await this.saveData(data);
    }

    async addCategory(categoryData: Omit<Category, 'id'>): Promise<Category> {
        const newCategory: Category = { ...categoryData, id: generateLocalId() };
        const data = await this.getData();
        data.categories.push(newCategory);
        await this.saveData(data);
        return newCategory;
    }

    async addRecurringEntries(entriesToAdd: Omit<Entry, 'id'>[]): Promise<Entry[]> {
        const newEntries: Entry[] = entriesToAdd.map(e => ({ ...e, id: generateLocalId() }));
        const data = await this.getData();
        data.entries.push(...newEntries);
        await this.saveData(data);
        return newEntries;
    }

    async deleteAllEntries(): Promise<void> {
        const data = await this.getData();
        data.entries = [];
        await this.saveData(data);
    }

    async deleteEntriesByRecurringId(recurringId: string): Promise<void> {
        const data = await this.getData();
        data.entries = data.entries.filter(e => e.recurringId !== recurringId);
        await this.saveData(data);
    }

    async addInvestment(investmentData: Omit<Investment, 'id'>): Promise<Investment> {
        const newInvestment: Investment = { ...investmentData, id: generateLocalId() };
        const data = await this.getData();
        data.investments.push(newInvestment);
        await this.saveData(data);
        return newInvestment;
    }

    async deleteInvestment(investmentId: string): Promise<void> {
        const data = await this.getData();
        data.investments = data.investments.filter(inv => inv.id !== investmentId);
        await this.saveData(data);
    }

    async deleteAllInvestments(): Promise<void> {
        const data = await this.getData();
        data.investments = [];
        await this.saveData(data);
    }

    async addPortfolioAsset(assetData: PortfolioAsset): Promise<PortfolioAsset> {
        const data = await this.getData();
        if (!data.portfolioAssets.some(a => a.id === assetData.id)) {
            data.portfolioAssets.push(assetData);
            await this.saveData(data);
        }
        return assetData;
    }

    async deletePortfolioAsset(assetId: string): Promise<void> {
        const data = await this.getData();
        data.portfolioAssets = data.portfolioAssets.filter(a => a.id !== assetId);
        await this.saveData(data);
    }
    
    async deleteAllPortfolioAssets(): Promise<void> {
        const data = await this.getData();
        data.portfolioAssets = [];
        await this.saveData(data);
    }

    async addFinancialGoal(goalData: Omit<FinancialGoal, 'id'>): Promise<FinancialGoal> {
        const newGoal: FinancialGoal = { ...goalData, id: generateLocalId() };
        const data = await this.getData();
        data.financialGoals.push(newGoal);
        await this.saveData(data);
        return newGoal;
    }

    async deleteFinancialGoal(goalId: string): Promise<void> {
        const data = await this.getData();
        data.financialGoals = data.financialGoals.filter(g => g.id !== goalId);
        await this.saveData(data);
    }

    async updateFinancialGoal(goal: FinancialGoal): Promise<void> {
        const data = await this.getData();
        const index = data.financialGoals.findIndex(g => g.id === goal.id);
        if (index > -1) {
            data.financialGoals[index] = goal;
            await this.saveData(data);
        }
    }

    async deleteAllFinancialGoals(): Promise<void> {
        const data = await this.getData();
        data.financialGoals = [];
        await this.saveData(data);
    }
}

// --- Firebase Implementation ---
export class FirebaseDataService implements DataService {
    private userId: string;
    private categoriesCol: firebase.firestore.CollectionReference;
    private entriesCol: firebase.firestore.CollectionReference;
    private investmentsCol: firebase.firestore.CollectionReference;
    private portfolioAssetsCol: firebase.firestore.CollectionReference;
    private financialGoalsCol: firebase.firestore.CollectionReference;

    constructor(userId: string) {
        this.userId = userId;
        const userDoc = db.collection('users').doc(this.userId);
        this.categoriesCol = userDoc.collection('categories');
        this.entriesCol = userDoc.collection('entries');
        this.investmentsCol = userDoc.collection('investments');
        this.portfolioAssetsCol = userDoc.collection('portfolioAssets');
        this.financialGoalsCol = userDoc.collection('financialGoals');
    }

    private async seedInitialCategories(): Promise<Category[]> {
        const batch = db.batch();
        const seededCategories: Category[] = [];

        INITIAL_CATEGORIES.forEach(category => {
            const { id, ...categoryData } = category;
            const docRef = this.categoriesCol.doc();
            batch.set(docRef, categoryData);
            seededCategories.push({ ...categoryData, id: docRef.id } as Category);
        });

        await batch.commit();
        return seededCategories;
    }

    async initialize(): Promise<DataContainer> {
        const categoriesSnapshot = await this.categoriesCol.get();
        let categories: Category[] = [];

        if (categoriesSnapshot.empty) {
            categories = await this.seedInitialCategories();
        } else {
            categories = categoriesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
        }

        const entriesSnapshot = await this.entriesCol.get();
        const entries: Entry[] = entriesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Entry));
        
        const investmentsSnapshot = await this.investmentsCol.get();
        const investments: Investment[] = investmentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Investment));

        const portfolioAssetsSnapshot = await this.portfolioAssetsCol.get();
        const portfolioAssets: PortfolioAsset[] = portfolioAssetsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PortfolioAsset));

        const financialGoalsSnapshot = await this.financialGoalsCol.get();
        const financialGoals: FinancialGoal[] = financialGoalsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FinancialGoal));

        return { categories, entries, investments, portfolioAssets, financialGoals };
    }

    async addEntry(entryData: Omit<Entry, 'id'>): Promise<Entry> {
        const docRef = await this.entriesCol.add(entryData);
        return { ...entryData, id: docRef.id } as Entry;
    }

    async deleteEntry(entryId: string): Promise<void> {
        await this.entriesCol.doc(entryId).delete();
    }

    async addCategory(categoryData: Omit<Category, 'id'>): Promise<Category> {
        const docRef = await this.categoriesCol.add(categoryData);
        return { ...categoryData, id: docRef.id } as Category;
    }
    
    async addRecurringEntries(entriesToAdd: Omit<Entry, 'id'>[]): Promise<Entry[]> {
        const batch = db.batch();
        const newEntries: Entry[] = [];

        entriesToAdd.forEach(entryData => {
            const docRef = this.entriesCol.doc();
            batch.set(docRef, entryData);
            newEntries.push({ ...entryData, id: docRef.id } as Entry);
        });

        await batch.commit();
        return newEntries;
    }
    
    private async deleteCollection(collectionRef: firebase.firestore.CollectionReference): Promise<void> {
        const snapshot = await collectionRef.limit(500).get();
        if (snapshot.size === 0) return;
    
        const batch = db.batch();
        snapshot.docs.forEach(doc => batch.delete(doc.ref));
        await batch.commit();
    
        if (snapshot.size === 500) {
            await this.deleteCollection(collectionRef);
        }
    }
    
    async deleteAllEntries(): Promise<void> {
        await this.deleteCollection(this.entriesCol);
    }
    
    async deleteAllInvestments(): Promise<void> {
        await this.deleteCollection(this.investmentsCol);
    }
    
    async deleteAllPortfolioAssets(): Promise<void> {
        await this.deleteCollection(this.portfolioAssetsCol);
    }
    
    async deleteAllFinancialGoals(): Promise<void> {
        await this.deleteCollection(this.financialGoalsCol);
    }

    async deleteEntriesByRecurringId(recurringId: string): Promise<void> {
        const q = this.entriesCol.where("recurringId", "==", recurringId).limit(500);
        const snapshot = await q.get();
        
        if (snapshot.empty) return;

        const batch = db.batch();
        snapshot.docs.forEach(doc => batch.delete(doc.ref));
        await batch.commit();

        if (snapshot.size === 500) {
            await this.deleteEntriesByRecurringId(recurringId);
        }
    }
    
    async addInvestment(investmentData: Omit<Investment, 'id'>): Promise<Investment> {
        const docRef = await this.investmentsCol.add(investmentData);
        return { ...investmentData, id: docRef.id } as Investment;
    }

    async deleteInvestment(investmentId: string): Promise<void> {
        await this.investmentsCol.doc(investmentId).delete();
    }
    
    async addPortfolioAsset(assetData: PortfolioAsset): Promise<PortfolioAsset> {
        // Use custom doc id to prevent duplicates
        const docRef = this.portfolioAssetsCol.doc(assetData.id);
        await docRef.set(assetData);
        return { ...assetData, id: docRef.id };
    }

    async deletePortfolioAsset(assetId: string): Promise<void> {
        await this.portfolioAssetsCol.doc(assetId).delete();
    }

    async addFinancialGoal(goalData: Omit<FinancialGoal, 'id'>): Promise<FinancialGoal> {
        const docRef = await this.financialGoalsCol.add(goalData);
        return { ...goalData, id: docRef.id } as FinancialGoal;
    }
    
    async deleteFinancialGoal(goalId: string): Promise<void> {
        await this.financialGoalsCol.doc(goalId).delete();
    }

    async updateFinancialGoal(goal: FinancialGoal): Promise<void> {
        const { id, ...goalData } = goal;
        await this.financialGoalsCol.doc(id).update(goalData);
    }
}