import React, { useState, useEffect } from 'react';
import { GoogleIcon } from './icons/GoogleIcon';
import { LocalDataService } from '../services/dataService';
import { LocalProfileInfo } from '../types';
import { Spinner } from './Spinner';
import { TrashIcon } from './icons/TrashIcon';
import { ArrowLeftIcon } from './icons/ArrowLeftIcon';
import { UserCircleIcon } from './icons/UserCircleIcon';

interface AuthScreenProps {
    onLogin: (email: string, password: string) => Promise<void>;
    onSignup: (email: string, password: string) => Promise<void>;
    onGoogleLogin: () => Promise<void>;
    onLocalLogin: (profile: LocalProfileInfo) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onSignup, onGoogleLogin, onLocalLogin }) => {
    const [view, setView] = useState<'cloud' | 'local'>('cloud');
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    
    // Local profile states
    const [localProfiles, setLocalProfiles] = useState<LocalProfileInfo[]>([]);
    const [newProfileName, setNewProfileName] = useState('');
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileError, setProfileError] = useState('');

    useEffect(() => {
        if (view === 'local') {
            const loadProfiles = async () => {
                setProfileLoading(true);
                try {
                    const profiles = await LocalDataService.getLocalProfiles();
                    setLocalProfiles(profiles);
                } catch (e) {
                    setProfileError("Não foi possível carregar os perfis locais.");
                    console.error(e);
                } finally {
                    setProfileLoading(false);
                }
            };
            loadProfiles();
        }
    }, [view]);


    const handleGoogleClick = async () => {
        setError('');
        setGoogleLoading(true);
        try {
            await onGoogleLogin();
        } catch (err: any) {
             if (err.code !== 'auth/popup-closed-by-user') {
                setError('Falha ao entrar com Google. Tente novamente.');
            }
        } finally {
            setGoogleLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!email || !password) {
            setError('Por favor, preencha todos os campos.');
            setLoading(false);
            return;
        }

        try {
            if (isLogin) {
                await onLogin(email, password);
            } else {
                await onSignup(email, password);
            }
        } catch (err: any) {
            if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
                setError('E-mail ou senha inválidos.');
            } else if (err.code === 'auth/email-already-in-use') {
                setError('Este e-mail já está em uso.');
            } else if (err.code === 'auth/weak-password') {
                setError('A senha deve ter pelo menos 6 caracteres.');
            } else {
                setError('Ocorreu um erro. Tente novamente.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleCreateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newProfileName.trim()) {
            setProfileError('O nome do perfil não pode ser vazio.');
            return;
        }
        setProfileLoading(true);
        setProfileError('');
        try {
            const newProfile = await LocalDataService.addLocalProfile(newProfileName);
            onLocalLogin(newProfile);
        } catch (err) {
            setProfileError('Erro ao criar perfil.');
        } finally {
            setProfileLoading(false);
        }
    };

    const handleDeleteProfile = async (profileId: string) => {
        if (window.confirm("Tem certeza que deseja excluir este perfil e todos os seus dados? Esta ação é irreversível.")) {
            setProfileLoading(true);
            await LocalDataService.deleteLocalProfile(profileId);
            const updatedProfiles = await LocalDataService.getLocalProfiles();
            setLocalProfiles(updatedProfiles);
            setProfileLoading(false);
        }
    };


    const renderCloudLogin = () => (
        <>
            <div className="space-y-4">
                    <button
                        onClick={handleGoogleClick}
                        disabled={googleLoading || loading}
                        className="w-full flex justify-center items-center gap-3 py-3 px-4 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <GoogleIcon />
                        {googleLoading ? 'Aguarde...' : 'Entrar com Google'}
                    </button>
            </div>

            <div className="my-6 flex items-center">
                <div className="flex-grow border-t border-slate-300 dark:border-slate-600"></div>
                <span className="mx-4 text-sm text-slate-500 dark:text-slate-400">ou</span>
                <div className="flex-grow border-t border-slate-300 dark:border-slate-600"></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                        E-mail
                    </label>
                    <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-lg shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                        placeholder="voce@exemplo.com"
                    />
                </div>

                <div>
                    <label htmlFor="password"className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                        Senha
                    </label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-lg shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                        placeholder="••••••••"
                    />
                </div>

                {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                <div>
                    <button
                        type="submit"
                        disabled={loading || googleLoading}
                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 disabled:bg-sky-400 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Carregando...' : (isLogin ? 'Entrar com E-mail' : 'Criar Conta com E-mail')}
                    </button>
                </div>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
                {isLogin ? 'Não tem uma conta?' : 'Já tem uma conta?'}
                <button
                    onClick={() => {
                        setIsLogin(!isLogin);
                        setError('');
                    }}
                    className="ml-1 font-medium text-sky-600 hover:text-sky-500 dark:text-sky-400 dark:hover:text-sky-300"
                >
                    {isLogin ? 'Cadastre-se' : 'Faça login'}
                </button>
            </p>
            
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <button
                    onClick={() => setView('local')}
                    className="w-full text-center py-2 px-4 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
                >
                    Acessar Perfis Locais
                </button>
            </div>
        </>
    );

    const renderLocalProfileManager = () => (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <button onClick={() => setView('cloud')} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">
                    <ArrowLeftIcon className="w-5 h-5"/>
                </button>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Perfis Locais</h3>
            </div>
            
            <form onSubmit={handleCreateProfile} className="flex gap-2">
                <input
                    type="text"
                    value={newProfileName}
                    onChange={e => setNewProfileName(e.target.value)}
                    placeholder="Nome do novo perfil"
                    className="flex-grow block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                    disabled={profileLoading}
                />
                <button type="submit" disabled={profileLoading} className="py-3 px-5 rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:bg-sky-400 font-semibold">
                    {profileLoading ? <Spinner size="sm"/> : 'Criar'}
                </button>
            </form>
            {profileError && <p className="text-sm text-red-500 text-center">{profileError}</p>}

            <div className="space-y-3">
                {profileLoading && localProfiles.length === 0 && <div className="text-center"><Spinner /></div>}
                
                {localProfiles.length > 0 ? (
                    <ul className="space-y-3 max-h-60 overflow-y-auto pr-2">
                        {localProfiles.map(profile => (
                            <li key={profile.id} className="flex items-center gap-3 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg">
                                <UserCircleIcon className="w-8 h-8 text-slate-400" />
                                <span className="flex-grow font-semibold text-slate-800 dark:text-slate-200">{profile.name}</span>
                                <button onClick={() => handleDeleteProfile(profile.id)} className="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-800 rounded-full transition-colors" aria-label={`Excluir perfil ${profile.name}`}>
                                    <TrashIcon className="w-5 h-5" />
                                </button>
                                <button onClick={() => onLocalLogin(profile)} className="py-2 px-4 rounded-lg bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700">Acessar</button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    !profileLoading && <p className="text-center text-sm text-slate-500 dark:text-slate-400">Nenhum perfil local encontrado. Crie um para começar!</p>
                )}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-900 p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">Planejador Financeiro</h1>
                    <p className="text-slate-600 dark:text-slate-400 mt-2">
                        {view === 'cloud' ? 'Acesse sua conta para começar' : 'Gerencie seus perfis salvos no dispositivo'}
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-800 shadow-xl rounded-xl p-6 sm:p-8 transition-all">
                   {view === 'cloud' ? renderCloudLogin() : renderLocalProfileManager()}
                </div>
            </div>
        </div>
    );
};

export default AuthScreen;