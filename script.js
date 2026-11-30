/* Module principal : les fonctions de traduction sont importées pour garder les dépendances explicites et le démarrage sans variables globales. */
import { getCurrentLanguage, translate } from './js/i18n.js';

/* ==================== 1. ÉTAT DE L'APPLICATION & CONFIGURATION ==================== */
/* Centralise les constantes, la configuration par défaut et les valeurs partagées pour que chaque rendu utilise une même source de vérité. */
const STORAGE_KEY = 'kobotrack_data_v1';

// Palette de couleurs du graphique en anneau
const CATEGORY_COLORS = {
    'Alimentation': '#F59E0B',        // Ambre
    'Transport': '#3B82F6',           // Bleu électrique
    'Abonnements': '#8B5CF6',         // Violet
    'Épargne dédiée': '#10B981',      // Vert émeraude
    'Salaire / Freelance': '#06B6D4', // Cyan
    'Autre': '#64748B'                // Ardoise
};

const DEFAULT_CATEGORIES = [
    'Salaire / Freelance',
    'Épargne dédiée',
    'Alimentation',
    'Transport',
    'Abonnements'
];
const ADD_CATEGORY_VALUE = '__add_category__';
const DEFAULT_CATEGORY_TRANSLATIONS = {
    'Salaire / Freelance': 'category.salary',
    'Épargne dédiée': 'category.savings',
    'Alimentation': 'category.food',
    'Transport': 'category.transport',
    'Abonnements': 'category.subscriptions'
};

const DEFAULT_CURRENCY_CODES = [
    'XOF', 'USD', 'EUR', 'GHS', 'GNF', 'NGN', 'ZAR', 'JPY', 'CNY',
    'XAF', 'GBP', 'CAD', 'AUD', 'CHF', 'MAD', 'KES', 'INR', 'BRL',
    'AED', 'DZD', 'EGP', 'RWF', 'UGX', 'TZS', 'XCD', 'KRW', 'SGD',
    'HKD', 'NZD', 'MXN', 'SEK', 'NOK', 'PLN', 'TRY', 'RUB'
];

let exchangeRates = { USD: 1 };
let exchangeRateStatus = 'loading';
let exchangeRateUpdatedDate = null;
let exchangeRatesRequested = false;
let isEditingProfile = false;
let appInitialized = false;
const localizedMessages = new Map();
let currencyDisplayNames = createCurrencyDisplayNames();

// État global centralisé
let appState = {
    transactions: [],
    customCategories: [],
    goalAmount: 500,
    savingsRate: 20,
    deadlineDate: '',
    currencyCode: 'XOF',
    goalTitle: 'Objectif d’épargne',
    userName: '',
    onboardingComplete: false,
    theme: 'light',
    balanceHidden: false,
    converterFrom: 'XOF',
    converterTo: 'USD',
    filterType: 'all',
    filterCategory: 'all'
};

// Mémorisation des valeurs précédentes pour animer les compteurs en douceur
let dashboardInitialized = false;
let milestoneHideTimeout = null;
let milestoneSequenceTimeouts = [];
let previousMetrics = {
    balance: 0,
    totalIncome: 0,
    totalExpense: 0,
    percentage: 0
};

/* ==================== 2. SÉLECTEURS DOM ==================== */
/* Rassemble les nœuds HTML utilisés par les fonctions suivantes afin de rendre explicites leurs dépendances à l’interface. */
const dom = {
    html: document.documentElement,
    moduleFallback: document.getElementById('module-fallback'),
    appHeader: document.getElementById('app-header'),
    sidebar: document.getElementById('app-sidebar'),
    sidebarToggle: document.getElementById('sidebar-toggle'),
    sidebarBrandClose: document.getElementById('sidebar-brand-close'),
    sidebarClose: document.getElementById('sidebar-close'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),
    sidebarTransactionLink: document.getElementById('sidebar-transaction-link'),
    transactionSection: document.getElementById('new-transaction-section'),
    onboardingView: document.getElementById('onboarding-view'),
    onboardingForm: document.getElementById('onboarding-form'),
    onboardingBadge: document.getElementById('onboarding-badge'),
    onboardingTitle: document.getElementById('onboarding-title'),
    onboardingIntro: document.getElementById('onboarding-intro'),
    onboardingName: document.getElementById('onboarding-name'),
    onboardingGoalTitle: document.getElementById('onboarding-goal-title'),
    onboardingCurrency: document.getElementById('onboarding-currency'),
    onboardingCurrencyLabel: document.getElementById('onboarding-currency-label'),
    onboardingCurrencyNote: document.getElementById('onboarding-currency-note'),
    onboardingGoalAmount: document.getElementById('onboarding-goal-amount'),
    onboardingSavingsRate: document.getElementById('onboarding-savings-rate'),
    onboardingDeadline: document.getElementById('onboarding-deadline'),
    onboardingError: document.getElementById('onboarding-error'),
    onboardingSubmit: document.getElementById('onboarding-submit'),
    onboardingCancel: document.getElementById('onboarding-cancel'),
    editProfileBtn: document.getElementById('edit-profile-btn'),
    dashboardView: document.getElementById('dashboard-view'),
    welcomeMessage: document.getElementById('welcome-message'),
    themeToggle: document.getElementById('theme-toggle'),
    goalCard: document.querySelector('.goal-card'),
    goalTitle: document.getElementById('goal-section-title'),
    editGoalTargetBtn: document.getElementById('edit-goal-target-btn'),
    goalTargetEditor: document.getElementById('goal-target-editor'),
    goalTargetForm: document.getElementById('goal-target-form'),
    cancelGoalTargetBtn: document.getElementById('cancel-goal-target-btn'),
    goalTargetError: document.getElementById('goal-target-error'),
    goalAmountInput: document.getElementById('goal-amount-input'),
    savingsRateForm: document.getElementById('savings-rate-form'),
    savingsPlanToggle: document.getElementById('savings-plan-toggle'),
    savingsPlanToggleLabel: document.getElementById('savings-plan-toggle-label'),
    savingsPlanPanel: document.getElementById('savings-plan-panel'),
    dashboardSavingsRate: document.getElementById('dashboard-savings-rate'),
    savingsRateError: document.getElementById('savings-rate-error'),
    savingsRateTarget: document.getElementById('savings-rate-target'),
    savingsRateProgress: document.getElementById('savings-rate-progress'),
    deadlineForm: document.getElementById('deadline-form'),
    dashboardDeadline: document.getElementById('dashboard-deadline'),
    deadlineSummary: document.getElementById('deadline-summary'),
    deadlineDaily: document.getElementById('deadline-daily'),
    deadlineWeekly: document.getElementById('deadline-weekly'),
    savingsAdviceStatus: document.getElementById('savings-advice-status'),
    targetCurrencyLabel: document.getElementById('target-currency-label'),
    targetAmountDisplay: document.getElementById('target-amount-display'),
    goalPercentage: document.getElementById('goal-percentage'),
    progressFill: document.getElementById('progress-fill'),
    goalMessage: document.getElementById('goal-message'),
    milestoneMessage: document.getElementById('milestone-message'),
    converterToggle: document.getElementById('converter-toggle'),
    converterSection: document.getElementById('converter-section'),
    converterAmount: document.getElementById('converter-amount'),
    converterFrom: document.getElementById('converter-from'),
    converterTo: document.getElementById('converter-to'),
    converterResult: document.getElementById('converter-result'),
    converterRate: document.getElementById('converter-rate'),
    currencyRateStatus: document.getElementById('currency-rate-status'),
    converterSwap: document.getElementById('converter-swap'),
    balanceAmount: document.getElementById('balance-amount'),
    balanceVisibilityToggle: document.getElementById('balance-visibility-toggle'),
    incomeAmount: document.getElementById('income-amount'),
    expenseAmount: document.getElementById('expense-amount'),
    expenseRatio: document.getElementById('expense-ratio'),
    expenseAlertBadge: document.getElementById('expense-alert-badge'),
    expenseCardContainer: document.getElementById('expense-card-container'),
    donutCanvas: document.getElementById('expenses-donut-chart'),
    chartLegend: document.getElementById('chart-legend'),
    chartTotalLabel: document.getElementById('chart-total-label'),
    form: document.getElementById('transaction-form'),
    txDesc: document.getElementById('tx-desc'),
    txAmount: document.getElementById('tx-amount'),
    transactionCurrencyLabel: document.getElementById('transaction-currency-label'),
    txType: document.getElementById('tx-type'),
    txCategory: document.getElementById('tx-category'),
    txDate: document.getElementById('tx-date'),
    incomeSavingsSuggestion: document.getElementById('income-savings-suggestion'),
    errorDesc: document.getElementById('error-desc'),
    errorAmount: document.getElementById('error-amount'),
    errorDate: document.getElementById('error-date'),
    errorCategory: document.getElementById('error-category'),
    customCategoryPanel: document.getElementById('custom-category-panel'),
    customCategoryName: document.getElementById('custom-category-name'),
    customCategoryError: document.getElementById('custom-category-error'),
    addCategoryBtn: document.getElementById('add-category-btn'),
    txList: document.getElementById('transaction-list'),
    emptyState: document.getElementById('empty-state'),
    filterPills: document.querySelectorAll('.pill'),
    filterCategory: document.getElementById('filter-category'),
    resetBtn: document.getElementById('reset-btn')
};

/* ==================== 3. PERSISTANCE (LOCALSTORAGE) ==================== */
/* Charge les anciennes et nouvelles préférences, contrôle leurs valeurs, puis écrit un instantané JSON cohérent dans le navigateur. */
function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        const parsed = JSON.parse(saved);
        appState = { ...appState, ...parsed };
        appState.onboardingComplete = parsed.onboardingComplete !== false;
        appState.balanceHidden = parsed.balanceHidden === true;
        appState.savingsRate = Number.isFinite(Number(parsed.savingsRate))
            ? Math.min(100, Math.max(0, Number(parsed.savingsRate)))
            : 20;
        appState.deadlineDate = /^\d{4}-\d{2}-\d{2}$/.test(parsed.deadlineDate || '')
            ? parsed.deadlineDate
            : '';
        if (!parsed.currencyCode) {
            appState.currencyCode = 'XOF';
            appState.goalAmount = Number.isFinite(parsed.goalAmount)
                ? parsed.goalAmount
                : (Number(parsed.goalUsd) || 500) * (Number(parsed.exchangeRate) || 615);
            appState.converterFrom = 'XOF';
            appState.converterTo = 'USD';
            if (parsed.goalTitle === `Coaching — ${parsed.goalUsd} $`) {
                appState.goalTitle = 'Coaching';
            }
        }
        if (!/^[A-Z]{3}$/.test(appState.currencyCode)) appState.currencyCode = 'XOF';
        if (!/^[A-Z]{3}$/.test(appState.converterFrom)) appState.converterFrom = appState.currencyCode;
        if (!/^[A-Z]{3}$/.test(appState.converterTo)) appState.converterTo = 'USD';
    } else {
        appState.transactions = [];
        appState.onboardingComplete = false;
    }

    const seenCategories = new Set(DEFAULT_CATEGORIES.map(category => category.toLocaleLowerCase('fr')));
    const savedCategories = Array.isArray(appState.customCategories) ? appState.customCategories : [];
    appState.customCategories = [];
    savedCategories.forEach((category) => {
        if (typeof category !== 'string') return;
        const trimmedCategory = category.trim();
        const normalizedCategory = trimmedCategory.toLocaleLowerCase('fr');
        if (trimmedCategory.length < 2 || trimmedCategory.length > 40 || seenCategories.has(normalizedCategory)) return;
        seenCategories.add(normalizedCategory);
        appState.customCategories.push(trimmedCategory);
    });
}

function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
        transactions: appState.transactions,
        customCategories: appState.customCategories,
        goalAmount: appState.goalAmount,
        savingsRate: appState.savingsRate,
        deadlineDate: appState.deadlineDate,
        currencyCode: appState.currencyCode,
        goalTitle: appState.goalTitle,
        userName: appState.userName,
        onboardingComplete: appState.onboardingComplete,
        theme: appState.theme,
        balanceHidden: appState.balanceHidden,
        converterFrom: appState.converterFrom,
        converterTo: appState.converterTo
    }));
}

/* ==================== 4. UTILITAIRES DE FORMATAGE & ANIMATION ==================== */
/* Regroupe le formatage dépendant de la langue, les messages d’erreur localisés, les options partagées et les animations numériques. */
function formatCurrency(amount, currency) {
    const locale = getCurrentLanguage();
    const maximumFractionDigits = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        currencyDisplay: 'code'
    }).resolvedOptions().maximumFractionDigits;
    const formattedAmount = new Intl.NumberFormat(locale, {
        minimumFractionDigits: maximumFractionDigits,
        maximumFractionDigits
    }).format(amount);
    const currencyLabel = currency === 'XOF' ? 'FCFA' : currency;
    return `${formattedAmount} ${currencyLabel}`;
}

function createCurrencyDisplayNames() {
    return typeof Intl.DisplayNames === 'function'
        ? new Intl.DisplayNames([getCurrentLanguage()], { type: 'currency' })
        : null;
}

function getCurrencyName(code) {
    return (currencyDisplayNames ? currencyDisplayNames.of(code) : null) || code;
}

function getCategoryLabel(category) {
    const key = DEFAULT_CATEGORY_TRANSLATIONS[category];
    return key ? translate(key) : category;
}

function setLocalizedMessages(element, messages) {
    localizedMessages.set(element, messages);
    element.textContent = messages
        .map(({ key, values = {} }) => translate(key, values))
        .join(' ');
}

function clearLocalizedMessage(element) {
    localizedMessages.delete(element);
    element.textContent = '';
}

function refreshLocalizedMessages() {
    localizedMessages.forEach((messages, element) => {
        element.textContent = messages
            .map(({ key, values = {} }) => translate(key, values))
            .join(' ');
    });
}

function getCurrencyOptionLabel(code) {
    return code === 'XOF'
        ? `${getCurrencyName(code)} (FCFA — XOF)`
        : `${getCurrencyName(code)} (${code})`;
}

function populateCurrencyOptions(codes) {
    const selects = [dom.onboardingCurrency, dom.converterFrom, dom.converterTo];
    const selectedValues = selects.map((select, index) =>
        select.value || [appState.currencyCode, appState.converterFrom, appState.converterTo][index]
    );
    const availableCodes = Array.from(new Set([...codes, ...selectedValues]))
        .filter(code => /^[A-Z]{3}$/.test(code))
        .sort((a, b) => {
            if (a === 'XOF') return b === 'XOF' ? 0 : -1;
            if (b === 'XOF') return 1;
            return getCurrencyName(a).localeCompare(getCurrencyName(b), getCurrentLanguage());
        });

    selects.forEach((select, index) => {
        select.innerHTML = '';
        availableCodes.forEach((code) => {
            const option = document.createElement('option');
            option.value = code;
            option.textContent = getCurrencyOptionLabel(code);
            select.appendChild(option);
        });
        select.value = selectedValues[index];
    });
}

function updateCurrencyLabels(code = appState.currencyCode) {
    const label = code === 'XOF' ? 'FCFA' : code;
    dom.onboardingCurrencyLabel.textContent = label;
    dom.targetCurrencyLabel.textContent = label;
    dom.transactionCurrencyLabel.textContent = label;
    const placeholderKey = code === 'XOF'
        ? 'onboarding.amountPlaceholderXof'
        : 'onboarding.amountPlaceholder';
    dom.onboardingGoalAmount.dataset.i18nPlaceholder = placeholderKey;
    dom.onboardingGoalAmount.placeholder = translate(placeholderKey);
}

function updateExchangeRateStatus() {
    if (exchangeRateStatus === 'loading') {
        dom.currencyRateStatus.textContent = translate('converter.rateLoading');
    } else if (exchangeRateStatus === 'error') {
        dom.currencyRateStatus.textContent = translate('converter.rateError');
    } else if (exchangeRateUpdatedDate) {
        const date = new Intl.DateTimeFormat(getCurrentLanguage())
            .format(new Date(`${exchangeRateUpdatedDate}T00:00:00`));
        dom.currencyRateStatus.textContent = translate('converter.rateUpdated', { date });
    } else {
        dom.currencyRateStatus.textContent = translate('converter.rateDaily');
    }
}

async function loadExchangeRates() {
    if (exchangeRatesRequested || exchangeRateStatus === 'loaded') return;
    exchangeRatesRequested = true;
    exchangeRateStatus = 'loading';
    updateExchangeRateStatus();
    try {
        const response = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json');
        if (!response.ok) throw new Error(`Le service de taux a répondu ${response.status}.`);

        const data = await response.json();
        if (!data.usd || !Number.isFinite(data.usd.usd)) throw new Error('Réponse de taux de change invalide.');
        const supportedCodes = typeof Intl.supportedValuesOf === 'function'
            ? new Set(Intl.supportedValuesOf('currency'))
            : new Set(DEFAULT_CURRENCY_CODES);
        exchangeRates = Object.fromEntries(
            Object.entries(data.usd)
                .filter(([code, rate]) => supportedCodes.has(code.toUpperCase()) && Number.isFinite(rate))
                .map(([code, rate]) => [code.toUpperCase(), rate])
        );
        populateCurrencyOptions(Object.keys(exchangeRates));
        exchangeRateStatus = 'loaded';
        exchangeRateUpdatedDate = /^\d{4}-\d{2}-\d{2}$/.test(data.date) ? data.date : null;
        updateExchangeRateStatus();
        renderCurrencyConverter();
    } catch (error) {
        exchangeRatesRequested = false;
        exchangeRateStatus = 'error';
        updateExchangeRateStatus();
        console.error('Impossible de charger les taux de change.', error);
    }
}

/**
 * Anime une valeur numérique d'un point A vers un point B avec décélération fluide
 */
function animateNumber(element, startVal, endVal, formatter, duration = 550) {
    if (startVal === endVal) {
        element.textContent = formatter(endVal);
        return;
    }

    const startTime = performance.now();

    function step(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Courbe easeOutQuart pour un ralentissement naturel à l'arrivée
        const ease = 1 - Math.pow(1 - progress, 4);
        const currentVal = startVal + (endVal - startVal) * ease;

        element.textContent = formatter(currentVal);

        if (progress < 1) {
            requestAnimationFrame(step);
        } else {
            element.textContent = formatter(endVal);
        }
    }

    requestAnimationFrame(step);
}

/* ==================== 5. CALCULS FINANCIERS ==================== */
/* Dérive les sommes de revenus et dépenses depuis les transactions; les objectifs d’épargne et de délai sont calculés à partir de ces métriques. */
function calculateMetrics() {
    let totalIncome = 0;
    let totalExpense = 0;

    appState.transactions.forEach(tx => {
        if (tx.type === 'income') {
            totalIncome += tx.amount;
        } else {
            totalExpense += tx.amount;
        }
    });

    const balance = totalIncome - totalExpense;
    const effectiveSavings = Math.max(0, balance);
    const rawPercentage = (effectiveSavings / appState.goalAmount) * 100;
    const clampedPercentage = Math.min(100, Math.max(0, rawPercentage));
    const expenseRatio = totalIncome > 0 ? Math.round((totalExpense / totalIncome) * 100) : 0;

    return {
        totalIncome,
        totalExpense,
        balance,
        effectiveSavings,
        recommendedSavings: totalIncome * appState.savingsRate / 100,
        percentage: clampedPercentage,
        expenseRatio
    };
}

/* Convertit une date ISO en UTC pour éviter les écarts d’un jour causés par les fuseaux horaires locaux. */
function getDaysUntilDeadline(deadlineDate) {
    if (!deadlineDate) return null;
    const [year, month, day] = deadlineDate.split('-').map(Number);
    const deadline = Date.UTC(year, month - 1, day);
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((deadline - today) / 86400000);
}

/* Fournit une date locale stable pour les limites de saisie sans dépendre du fuseau UTC du navigateur. */
function getLocalDateString(date = new Date()) {
    const localDate = new Date(date);
    localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
    return localDate.toISOString().slice(0, 10);
}

/* Calcule et affiche la cible d’épargne fondée sur les revenus, le rythme de l’échéance et un conseil prioritaire contextualisé. */
function renderSavingsPlan(metrics) {
    const recommendedSavings = metrics.recommendedSavings;
    const savingsProgress = recommendedSavings > 0
        ? Math.min(100, metrics.effectiveSavings / recommendedSavings * 100)
        : 0;
    dom.savingsRateTarget.textContent = translate('savings.rateTarget', {
        amount: formatCurrency(recommendedSavings, appState.currencyCode)
    });
    dom.savingsRateProgress.textContent = translate('savings.rateProgress', {
        saved: formatCurrency(metrics.effectiveSavings, appState.currencyCode),
        progress: savingsProgress.toFixed(1)
    });

    const daysRemaining = getDaysUntilDeadline(appState.deadlineDate);
    if (daysRemaining === null) {
        dom.deadlineSummary.textContent = translate('savings.deadlineUnset');
        dom.deadlineDaily.textContent = '';
        dom.deadlineWeekly.textContent = '';
    } else {
        const [year, month, day] = appState.deadlineDate.split('-').map(Number);
        const deadlineLabel = new Intl.DateTimeFormat(getCurrentLanguage(), {
            dateStyle: 'long'
        }).format(new Date(year, month - 1, day));
        dom.deadlineSummary.textContent = daysRemaining < 0
            ? translate('savings.deadlinePassed', { date: deadlineLabel, days: Math.abs(daysRemaining) })
            : daysRemaining === 0
                ? translate('savings.deadlineToday', { date: deadlineLabel })
                : translate('savings.deadlineRemaining', { date: deadlineLabel, days: daysRemaining });

        const remainingToGoal = Math.max(0, appState.goalAmount - metrics.effectiveSavings);
        if (remainingToGoal === 0) {
            dom.deadlineDaily.textContent = translate('savings.deadlineReached');
            dom.deadlineWeekly.textContent = '';
        } else if (daysRemaining > 0) {
            dom.deadlineDaily.textContent = translate('savings.dailyTarget', {
                amount: formatCurrency(remainingToGoal / daysRemaining, appState.currencyCode)
            });
            dom.deadlineWeekly.textContent = translate('savings.weeklyTarget', {
                amount: formatCurrency(remainingToGoal / daysRemaining * 7, appState.currencyCode)
            });
        } else {
            dom.deadlineDaily.textContent = '';
            dom.deadlineWeekly.textContent = '';
        }
    }

    let adviceKey = 'savings.adviceOnTrack';
    let adviceTone = 'is-positive';
    if (daysRemaining !== null && daysRemaining >= 0 && daysRemaining <= 14
        && metrics.effectiveSavings < appState.goalAmount) {
        adviceKey = 'savings.adviceUrgent';
        adviceTone = 'is-alert';
    } else if (metrics.expenseRatio > 70) {
        adviceKey = 'savings.adviceExpenses';
        adviceTone = 'is-alert';
    } else if (appState.savingsRate < 20) {
        adviceKey = 'savings.adviceRate';
        adviceTone = 'is-neutral';
    } else if (metrics.effectiveSavings < recommendedSavings) {
        adviceKey = 'savings.adviceProgress';
        adviceTone = 'is-neutral';
    }
    dom.savingsAdviceStatus.textContent = translate(adviceKey);
    dom.savingsAdviceStatus.classList.remove('is-positive', 'is-alert', 'is-neutral');
    dom.savingsAdviceStatus.classList.add(adviceTone);
}

/* Affiche une suggestion de mise de côté lorsque la saisie concerne un revenu, sans toucher au montant réellement enregistré. */
function renderIncomeSavingsSuggestion() {
    const amount = Number(dom.txAmount.value);
    const isIncome = dom.txType.value === 'income';
    if (!isIncome || !Number.isFinite(amount) || amount <= 0) {
        dom.incomeSavingsSuggestion.classList.add('hidden');
        return;
    }
    dom.incomeSavingsSuggestion.textContent = translate('savings.incomeSuggestion', {
        amount: formatCurrency(amount * appState.savingsRate / 100, appState.currencyCode)
    });
    dom.incomeSavingsSuggestion.classList.remove('hidden');
}

/* ==================== 6. RENDU DU TABLEAU DE BORD ==================== */
/* Met à jour les indicateurs, l’objectif principal et les états visuels après chaque modification de l’état financier. */
function getMotivationMessage(pct) {
    if (pct >= 100) return translate('goal.messageHit');
    if (pct >= 75) return translate('goal.message75');
    if (pct >= 50) return translate('goal.message50');
    if (pct >= 25) return translate('goal.message25');
    if (pct > 0) return translate('goal.messageProgress');
    return translate('goal.startMessage');
}

function showMilestone(threshold) {
    const messages = {
        25: 'goal.milestone25',
        50: 'goal.milestone50',
        75: 'goal.milestone75',
        100: 'goal.milestone100'
    };

    dom.goalCard.dataset.milestone = threshold;
    dom.milestoneMessage.textContent = translate(messages[threshold]);
    dom.milestoneMessage.classList.add('hidden');
    void dom.milestoneMessage.offsetWidth;
    dom.milestoneMessage.classList.remove('hidden');

    [dom.goalCard, dom.goalPercentage, dom.progressFill].forEach((element) => {
        element.classList.remove('milestone-celebrating', 'milestone-pop', 'milestone-burst');
    });
    void dom.goalCard.offsetWidth;
    dom.goalCard.classList.add('milestone-celebrating');
    dom.goalPercentage.classList.add('milestone-pop');
    dom.progressFill.classList.add('milestone-burst');

    if (milestoneHideTimeout) clearTimeout(milestoneHideTimeout);
    milestoneHideTimeout = setTimeout(() => {
        dom.milestoneMessage.classList.add('hidden');
        dom.goalCard.classList.remove('milestone-celebrating');
        dom.goalPercentage.classList.remove('milestone-pop');
        dom.progressFill.classList.remove('milestone-burst');
    }, 6000);
}

function celebrateMilestones(thresholds) {
    milestoneSequenceTimeouts.forEach(clearTimeout);
    milestoneSequenceTimeouts = thresholds.map((threshold, index) =>
        setTimeout(() => showMilestone(threshold), index * 850)
    );
}

function renderCurrencyConverter() {
    const amount = Number(dom.converterAmount.value);
    const from = dom.converterFrom.value;
    const to = dom.converterTo.value;
    const fromRate = exchangeRates[from];
    const toRate = exchangeRates[to];

    if (!Number.isFinite(amount) || amount < 0 || !fromRate || !toRate) {
        dom.converterResult.textContent = '—';
    } else {
        const convertedAmount = amount * (toRate / fromRate);
        dom.converterResult.textContent = formatCurrency(convertedAmount, to);
    }

    if (fromRate && toRate) {
        dom.converterRate.textContent = translate('converter.rateLine', {
            from: from === 'XOF' ? 'FCFA' : from,
            amount: formatCurrency(toRate / fromRate, to)
        });
    } else {
        dom.converterRate.textContent = translate('converter.rateUnavailable', { from, to });
    }
}

function isDefaultGoalTitle(title) {
    return title === 'Objectif d’épargne' || title === 'Objectif d’Épargne';
}

function renderDashboard() {
    const metrics = calculateMetrics();
    renderSavingsPlan(metrics);

    if (dashboardInitialized && metrics.percentage > previousMetrics.percentage) {
        const crossedMilestones = [25, 50, 75, 100].filter(
            threshold => previousMetrics.percentage < threshold && metrics.percentage >= threshold
        );
        if (crossedMilestones.length) celebrateMilestones(crossedMilestones);
    }

    // Animation de la progression vers le montant cible
    animateNumber(dom.goalPercentage, previousMetrics.percentage, metrics.percentage, (v) => `${v.toFixed(1)}%`);

    dom.goalTitle.textContent = isDefaultGoalTitle(appState.goalTitle)
        ? translate('goal.defaultTitle')
        : appState.goalTitle;
    dom.targetAmountDisplay.textContent = formatCurrency(appState.goalAmount, appState.currencyCode);
    dom.progressFill.style.width = `${metrics.percentage}%`;
    dom.progressFill.parentElement.setAttribute('aria-valuenow', metrics.percentage.toFixed(1));
    dom.goalMessage.textContent = getMotivationMessage(metrics.percentage);

    // Animation des compteurs des cartes de résumé
    if (appState.balanceHidden) {
        dom.balanceAmount.textContent = '••••••';
    } else {
        animateNumber(dom.balanceAmount, previousMetrics.balance, metrics.balance, (value) => formatCurrency(value, appState.currencyCode));
    }
    const balanceLabel = appState.balanceHidden ? 'summary.showBalance' : 'summary.hideBalance';
    dom.balanceVisibilityToggle.setAttribute('aria-label', translate(balanceLabel));
    dom.balanceVisibilityToggle.setAttribute('title', translate(balanceLabel));
    dom.balanceVisibilityToggle.setAttribute('aria-pressed', String(appState.balanceHidden));
    dom.balanceVisibilityToggle.querySelector('.visibility-icon-show').classList.toggle('hidden', appState.balanceHidden);
    dom.balanceVisibilityToggle.querySelector('.visibility-icon-hide').classList.toggle('hidden', !appState.balanceHidden);
    animateNumber(dom.incomeAmount, previousMetrics.totalIncome, metrics.totalIncome, (value) => `+ ${formatCurrency(value, appState.currencyCode)}`);
    animateNumber(dom.expenseAmount, previousMetrics.totalExpense, metrics.totalExpense, (value) => `- ${formatCurrency(value, appState.currencyCode)}`);

    dom.expenseRatio.textContent = translate('summary.expenseRatio', { ratio: metrics.expenseRatio });
    renderIncomeSavingsSuggestion();
    renderCurrencyConverter();

    // Alerte visuelle si les dépenses dépassent 70% des revenus
    if (metrics.expenseRatio > 70) {
        dom.expenseAlertBadge.classList.remove('hidden');
        dom.expenseCardContainer.classList.add('alert-border');
    } else {
        dom.expenseAlertBadge.classList.add('hidden');
        dom.expenseCardContainer.classList.remove('alert-border');
    }

    // Sauvegarde des valeurs courantes pour la prochaine animation
    previousMetrics = {
        balance: metrics.balance,
        totalIncome: metrics.totalIncome,
        totalExpense: metrics.totalExpense,
        percentage: metrics.percentage
    };
    dashboardInitialized = true;
}

function getTransactionCategories() {
    const historicalCategories = appState.transactions
        .map(tx => tx.category)
        .filter(category => typeof category === 'string' && category.trim() && category !== 'Autre');
    return Array.from(new Set([...DEFAULT_CATEGORIES, ...appState.customCategories, ...historicalCategories]));
}

function populateCategoryOptions() {
    const selectedCategory = dom.txCategory.value;
    const selectedFilter = dom.filterCategory.value || 'all';
    const categories = getTransactionCategories();

    dom.txCategory.innerHTML = '';
    categories.forEach((category) => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = getCategoryLabel(category);
        dom.txCategory.appendChild(option);
    });
    const addCategoryOption = document.createElement('option');
    addCategoryOption.value = ADD_CATEGORY_VALUE;
    addCategoryOption.textContent = translate('category.addOption');
    dom.txCategory.appendChild(addCategoryOption);
    dom.txCategory.value = categories.includes(selectedCategory) ? selectedCategory : categories[0];

    const filterCategories = Array.from(new Set([
        ...categories,
        ...appState.transactions.map(tx => tx.category).filter(category => typeof category === 'string' && category.trim())
    ]));
    dom.filterCategory.innerHTML = '';
    const allOption = document.createElement('option');
    allOption.value = 'all';
    allOption.textContent = translate('history.allCategories');
    dom.filterCategory.appendChild(allOption);
    filterCategories.forEach((category) => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = getCategoryLabel(category);
        dom.filterCategory.appendChild(option);
    });
    dom.filterCategory.value = filterCategories.includes(selectedFilter) ? selectedFilter : 'all';
}

function getCategoryColor(category) {
    if (Object.prototype.hasOwnProperty.call(CATEGORY_COLORS, category)) return CATEGORY_COLORS[category];
    let hash = 0;
    for (let index = 0; index < category.length; index += 1) {
        hash = (hash * 31 + category.charCodeAt(index)) >>> 0;
    }
    return `hsl(${hash % 360} 62% 48%)`;
}

/* ==================== 7. RENDU ANIMÉ DU GRAPHIQUE EN ANNEAU (CANVAS) ==================== */
/* Dessine la répartition des dépenses sur le canevas natif et maintient une légende lisible et accessible. */
let chartAnimationId = null;

function renderDonutChart(animate = true) {
    if (chartAnimationId) {
        cancelAnimationFrame(chartAnimationId);
    }

    const ctx = dom.donutCanvas.getContext('2d');
    const width = dom.donutCanvas.width;
    const height = dom.donutCanvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = 84;
    const lineWidth = 28;

    // Regroupement des dépenses par catégorie
    const expensesByCategory = {};
    let totalExpenses = 0;

    appState.transactions
        .filter(tx => tx.type === 'expense')
        .forEach(tx => {
            expensesByCategory[tx.category] = (expensesByCategory[tx.category] || 0) + tx.amount;
            totalExpenses += tx.amount;
        });

    dom.chartTotalLabel.textContent = translate('chart.total', {
        amount: formatCurrency(totalExpenses, appState.currencyCode)
    });
    dom.chartLegend.innerHTML = '';

    const isDark = appState.theme === 'dark';
    const emptyRingColor = isDark ? '#334155' : '#E2E8F0';
    const textColorMain = isDark ? '#F8FAFC' : '#0F172A';
    const textColorMuted = isDark ? '#94A3B8' : '#64748B';

    // Cas où aucune dépense n'est enregistrée
    if (totalExpenses === 0) {
        ctx.clearRect(0, 0, width, height);
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = emptyRingColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();

        ctx.fillStyle = textColorMuted;
        ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(translate('chart.zeroExpenses'), centerX, centerY);

        const emptyLegend = document.createElement('li');
        emptyLegend.className = 'empty-state';
        emptyLegend.textContent = translate('chart.empty');
        dom.chartLegend.appendChild(emptyLegend);
        return;
    }

    // Tri des catégories de la plus coûteuse à la moins coûteuse
    const sortedCategories = Object.entries(expensesByCategory).sort((a, b) => b[1] - a[1]);

    // Génération de la légende avec apparition décalée
    sortedCategories.forEach(([category, amount], index) => {
        const color = getCategoryColor(category);
        const percentage = ((amount / totalExpenses) * 100).toFixed(1);

        const li = document.createElement('li');
        li.className = 'legend-item';
        li.style.animationDelay = `${index * 0.06}s`;
        li.innerHTML = `
      <div class="legend-left">
        <span class="legend-dot" style="background-color: ${color};"></span>
        <span>${escapeHTML(getCategoryLabel(category))}</span>
      </div>
      <div class="legend-right">
        ${formatCurrency(amount, appState.currencyCode)} <span class="summary-sub">(${percentage}%)</span>
      </div>
    `;
        dom.chartLegend.appendChild(li);
    });

    // Animation progressive du tracé circulaire
    const duration = animate ? 650 : 0;
    const startTime = performance.now();

    function drawFrame(currentTime) {
        const elapsed = currentTime - startTime;
        const rawProgress = duration > 0 ? Math.min(elapsed / duration, 1) : 1;
        const easeProgress = 1 - Math.pow(1 - rawProgress, 3); // easeOutCubic

        ctx.clearRect(0, 0, width, height);

        // Anneau de fond subtil
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = emptyRingColor;
        ctx.lineWidth = lineWidth;
        ctx.stroke();

        // Dessin des portions proportionnelles à la progression de l'animation
        let startAngle = -Math.PI / 2;
        const totalSweep = Math.PI * 2 * easeProgress;

        sortedCategories.forEach(([category, amount]) => {
            const sliceAngle = (amount / totalExpenses) * totalSweep;
            const color = getCategoryColor(category);

            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.strokeStyle = color;
            ctx.lineWidth = lineWidth;
            ctx.stroke();

            startAngle += sliceAngle;
        });

        // Texte central
        ctx.fillStyle = textColorMuted;
        ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(translate('chart.centerLabel'), centerX, centerY - 10);

        ctx.fillStyle = textColorMain;
        ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(translate('chart.categoryCount', { count: sortedCategories.length }), centerX, centerY + 10);

        if (rawProgress < 1) {
            chartAnimationId = requestAnimationFrame(drawFrame);
        }
    }

    chartAnimationId = requestAnimationFrame(drawFrame);
}

/* ==================== 8. RENDU DE L'HISTORIQUE ==================== */
/* Filtre les transactions selon les choix actifs, puis génère des lignes sûres avec libellés, montants et actions de suppression. */
function renderTransactions() {
    const filtered = appState.transactions
        .filter(tx => {
            const matchType = appState.filterType === 'all' || tx.type === appState.filterType;
            const matchCat = appState.filterCategory === 'all' || tx.category === appState.filterCategory;
            return matchType && matchCat;
        })
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    dom.txList.innerHTML = '';

    if (filtered.length === 0) {
        dom.emptyState.classList.remove('hidden');
        return;
    }

    dom.emptyState.classList.add('hidden');

    filtered.forEach((tx, index) => {
        const li = document.createElement('li');
        li.className = 'tx-item';
        li.style.animationDelay = `${Math.min(index * 0.04, 0.3)}s`;

        const isIncome = tx.type === 'income';
        const sign = isIncome ? '+' : '-';
        const amountClass = isIncome ? 'text-success' : 'text-danger';
        const transactionDate = /^\d{4}-\d{2}-\d{2}$/.test(tx.date)
            ? new Intl.DateTimeFormat(getCurrentLanguage()).format(new Date(`${tx.date}T00:00:00`))
            : tx.date;

        li.innerHTML = `
      <div class="tx-info">
        <span class="tx-title">${escapeHTML(tx.description)}</span>
        <span class="tx-meta">${escapeHTML(getCategoryLabel(tx.category))} • ${escapeHTML(transactionDate)}</span>
      </div>
      <div class="tx-right">
        <span class="tx-amount ${amountClass}">${sign} ${formatCurrency(tx.amount, appState.currencyCode)}</span>
        <button type="button" class="btn-delete" data-id="${tx.id}" data-i18n-title="history.delete"
            data-i18n-aria-label="history.delete" title="${escapeHTML(translate('history.delete'))}"
            aria-label="${escapeHTML(translate('history.delete'))}">✕</button>
      </div>
    `;

        dom.txList.appendChild(li);
    });
}

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function applyTheme(theme) {
    dom.html.setAttribute('data-theme', theme);
    dom.themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
}

/* Observe les blocs à révéler et les retire de l’observation dès leur apparition. */
function setupScrollReveal() {
    const prefersReducedMotion = window.matchMedia
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

    const elements = document.querySelectorAll('[data-scroll-reveal]');
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('reveal-visible');
            currentObserver.unobserve(entry.target);
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -32px 0px'
    });

    elements.forEach((element) => {
        if (element.parentElement.classList.contains('summary-grid')) {
            const siblings = Array.from(element.parentElement.querySelectorAll('[data-scroll-reveal]'));
            element.style.setProperty('--reveal-delay', `${siblings.indexOf(element) * 70}ms`);
        }
        element.classList.add('reveal-pending');
        observer.observe(element);
    });
}

/* Relance l’entrée de l’onboarding lorsqu’on ouvre l’édition du profil. */
function replayOnboardingEntrance() {
    const prefersReducedMotion = window.matchMedia
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const enteringElements = Array.from(
        dom.onboardingView.querySelectorAll('.hero-enter, .hero-card-enter')
    ).map(element => ({
        element,
        animationClass: element.classList.contains('hero-card-enter') ? 'hero-card-enter' : 'hero-enter'
    }));

    enteringElements.forEach(({ element, animationClass }) => {
        element.classList.remove(animationClass);
    });
    void dom.onboardingView.offsetWidth;
    enteringElements.forEach(({ element, animationClass }) => {
        element.classList.add(animationClass);
    });
}

function refreshLocalizedContent() {
    refreshLocalizedMessages();
    currencyDisplayNames = createCurrencyDisplayNames();
    updateCurrencyLabels();
    populateCurrencyOptions(
        Object.keys(exchangeRates).length ? Object.keys(exchangeRates) : DEFAULT_CURRENCY_CODES
    );
    populateCategoryOptions();
    updateExchangeRateStatus();

    if (isEditingProfile) {
        dom.onboardingBadge.textContent = translate('onboarding.editBadge');
        dom.onboardingTitle.textContent = translate('onboarding.editTitle');
        dom.onboardingIntro.textContent = translate('onboarding.editIntro');
        dom.onboardingSubmit.textContent = translate('onboarding.save');
    }

    if (dom.goalCard.dataset.milestone) {
        dom.milestoneMessage.textContent = translate(`goal.milestone${dom.goalCard.dataset.milestone}`);
    }

    if (appState.onboardingComplete) {
        dom.welcomeMessage.textContent = appState.userName
            ? translate('welcome.named', { name: appState.userName })
            : translate('welcome.generic');
        renderDashboard();
        renderTransactions();
        renderDonutChart(false);
    } else {
        dom.goalTitle.textContent = translate('goal.defaultTitle');
    }
}

function showDashboard() {
    document.body.classList.remove('onboarding-active');
    dom.appHeader.classList.remove('hidden');
    dom.onboardingView.classList.add('hidden');
    dom.dashboardView.classList.remove('hidden');
    dom.sidebarTransactionLink.disabled = false;
    dom.welcomeMessage.textContent = appState.userName
        ? translate('welcome.named', { name: appState.userName })
        : translate('welcome.generic');

    renderDashboard();
    renderTransactions();
    renderDonutChart(true);
}

/* ==================== 9. VALIDATION & GESTION DES ÉVÉNEMENTS ==================== */
/* Vérifie les entrées utilisateur et relie chaque contrôle à la mise à jour, la persistance ou l’affichage correspondant. */
function validateForm() {
    let isValid = true;
    clearLocalizedMessage(dom.errorDesc);
    clearLocalizedMessage(dom.errorAmount);
    clearLocalizedMessage(dom.errorDate);
    clearLocalizedMessage(dom.errorCategory);

    if (dom.txDesc.value.trim().length < 2) {
        setLocalizedMessages(dom.errorDesc, [{ key: 'validation.description' }]);
        isValid = false;
    }

    const amountVal = parseFloat(dom.txAmount.value);
    if (isNaN(amountVal) || amountVal <= 0) {
        setLocalizedMessages(dom.errorAmount, [{ key: 'validation.amount' }]);
        isValid = false;
    }

    if (!dom.txDate.value) {
        setLocalizedMessages(dom.errorDate, [{ key: 'validation.date' }]);
        isValid = false;
    }

    if (dom.txCategory.value === ADD_CATEGORY_VALUE) {
        setLocalizedMessages(dom.errorCategory, [{ key: 'validation.category' }]);
        isValid = false;
    }

    return isValid;
}

function addCustomCategory() {
    const category = dom.customCategoryName.value.trim();
    clearLocalizedMessage(dom.customCategoryError);

    if (category.length < 2 || category.length > 40) {
        setLocalizedMessages(dom.customCategoryError, [{ key: 'validation.categoryLength' }]);
        return;
    }

    const normalizedCategory = category.toLocaleLowerCase('fr');
    if (getTransactionCategories().some(existing => existing.toLocaleLowerCase('fr') === normalizedCategory)) {
        setLocalizedMessages(dom.customCategoryError, [{ key: 'validation.categoryExists' }]);
        return;
    }

    appState.customCategories.push(category);
    saveState();
    populateCategoryOptions();
    dom.txCategory.value = category;
    dom.customCategoryName.value = '';
    dom.customCategoryPanel.classList.add('hidden');
}

/* Synchronise l’état accessible, l’interaction clavier et l’affichage du panneau latéral. */
function setSidebarOpen(isOpen, restoreFocus = true) {
    dom.sidebar.classList.toggle('is-open', isOpen);
    dom.sidebarBackdrop.classList.toggle('is-visible', isOpen);
    document.body.classList.toggle('sidebar-open', isOpen);
    dom.sidebarToggle.setAttribute('aria-expanded', String(isOpen));
    dom.sidebar.setAttribute('aria-hidden', String(!isOpen));

    if (isOpen) {
        dom.sidebar.removeAttribute('inert');
        dom.sidebarClose.focus();
        return;
    }

    dom.sidebar.setAttribute('inert', '');
    if (restoreFocus && !dom.appHeader.classList.contains('hidden')) dom.sidebarToggle.focus();
}

function setupEventListeners() {
    // Les entrées du panneau réutilisent les sections et flux déjà gérés par l’application.
    dom.sidebarTransactionLink.disabled = !appState.onboardingComplete;
    dom.sidebarToggle.addEventListener('click', () => {
        const isOpen = dom.sidebarToggle.getAttribute('aria-expanded') === 'true';
        setSidebarOpen(!isOpen);
    });
    dom.sidebarBrandClose.addEventListener('click', () => setSidebarOpen(false));
    dom.sidebarClose.addEventListener('click', () => setSidebarOpen(false));
    dom.sidebarBackdrop.addEventListener('click', () => setSidebarOpen(false));
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && dom.sidebarToggle.getAttribute('aria-expanded') === 'true') {
            setSidebarOpen(false);
        }
    });
    dom.sidebarTransactionLink.addEventListener('click', () => {
        setSidebarOpen(false, false);
        const prefersReducedMotion = window.matchMedia
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        dom.transactionSection.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start'
        });
        dom.transactionSection.focus({ preventScroll: true });
    });

    dom.editProfileBtn.addEventListener('click', () => {
        setSidebarOpen(false, false);
        if (!appState.onboardingComplete) {
            dom.onboardingName.focus();
            return;
        }

        isEditingProfile = true;
        dom.onboardingName.value = appState.userName;
        dom.onboardingGoalTitle.value = appState.goalTitle;
        dom.onboardingCurrency.value = appState.currencyCode;
        dom.onboardingCurrency.disabled = true;
        dom.onboardingGoalAmount.value = appState.goalAmount;
        dom.onboardingSavingsRate.value = appState.savingsRate;
        dom.onboardingDeadline.value = appState.deadlineDate;
        dom.onboardingDeadline.removeAttribute('min');
        dom.onboardingBadge.textContent = translate('onboarding.editBadge');
        dom.onboardingTitle.textContent = translate('onboarding.editTitle');
        dom.onboardingIntro.textContent = translate('onboarding.editIntro');
        dom.onboardingCurrencyNote.classList.remove('hidden');
        dom.onboardingSubmit.textContent = translate('onboarding.save');
        dom.onboardingCancel.classList.remove('hidden');
        clearLocalizedMessage(dom.onboardingError);
        dom.appHeader.classList.add('hidden');
        dom.dashboardView.classList.add('hidden');
        dom.onboardingView.classList.remove('hidden');
        replayOnboardingEntrance();
        dom.onboardingName.focus();
    });

    dom.onboardingCancel.addEventListener('click', () => {
        isEditingProfile = false;
        dom.onboardingCurrency.disabled = false;
        dom.onboardingCurrencyNote.classList.add('hidden');
        dom.onboardingBadge.textContent = translate('onboarding.badge');
        dom.onboardingTitle.textContent = translate('onboarding.title');
        dom.onboardingIntro.textContent = translate('onboarding.intro');
        dom.onboardingSubmit.textContent = translate('onboarding.create');
        dom.onboardingCancel.classList.add('hidden');
        dom.onboardingSavingsRate.value = appState.savingsRate;
        dom.onboardingDeadline.value = appState.deadlineDate;
        dom.onboardingDeadline.min = getLocalDateString();
        clearLocalizedMessage(dom.onboardingError);
        showDashboard();
    });

    dom.editGoalTargetBtn.addEventListener('click', () => {
        dom.goalAmountInput.value = appState.goalAmount;
        clearLocalizedMessage(dom.goalTargetError);
        dom.goalTargetEditor.classList.remove('hidden');
        dom.editGoalTargetBtn.setAttribute('aria-expanded', 'true');
        dom.goalAmountInput.focus();
    });

    dom.goalTargetForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const goalAmount = Number(dom.goalAmountInput.value);
        if (!Number.isFinite(goalAmount) || goalAmount < 10) {
            const currencyLabel = appState.currencyCode === 'XOF' ? 'FCFA' : appState.currencyCode;
            setLocalizedMessages(dom.goalTargetError, [{
                key: 'validation.targetAmount',
                values: { currency: currencyLabel }
            }]);
            dom.goalAmountInput.focus();
            return;
        }

        appState.goalAmount = goalAmount;
        saveState();
        renderDashboard();
        dom.goalTargetEditor.classList.add('hidden');
        dom.editGoalTargetBtn.setAttribute('aria-expanded', 'false');
        clearLocalizedMessage(dom.goalTargetError);
        dom.editGoalTargetBtn.focus();
    });

    dom.cancelGoalTargetBtn.addEventListener('click', () => {
        dom.goalAmountInput.value = appState.goalAmount;
        clearLocalizedMessage(dom.goalTargetError);
        dom.goalTargetEditor.classList.add('hidden');
        dom.editGoalTargetBtn.setAttribute('aria-expanded', 'false');
        dom.editGoalTargetBtn.focus();
    });

    dom.onboardingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const userName = dom.onboardingName.value.trim();
        const goalTitle = dom.onboardingGoalTitle.value.trim();
        const goalAmount = Number(dom.onboardingGoalAmount.value);
        const savingsRate = Number(dom.onboardingSavingsRate.value);
        const deadlineDate = dom.onboardingDeadline.value;
        const currencyCode = dom.onboardingCurrency.value;
        const errors = [];

        if (userName.length < 2) errors.push({ key: 'validation.name' });
        if (goalTitle.length < 2) errors.push({ key: 'validation.goal' });
        if (!Number.isFinite(goalAmount) || goalAmount < 10) {
            errors.push({
                key: 'validation.goalAmount',
                values: { currency: currencyCode === 'XOF' ? 'FCFA' : currencyCode }
            });
        }
        if (!Number.isFinite(savingsRate) || savingsRate < 0 || savingsRate > 100) {
            errors.push({ key: 'validation.savingsRate' });
        }
        if (!isEditingProfile && deadlineDate && deadlineDate < getLocalDateString()) {
            errors.push({ key: 'validation.deadline' });
        }

        if (errors.length) {
            setLocalizedMessages(dom.onboardingError, errors);
            return;
        }

        appState.userName = userName;
        appState.goalTitle = goalTitle;
        appState.goalAmount = goalAmount;
        appState.savingsRate = savingsRate;
        appState.deadlineDate = deadlineDate;
        if (!isEditingProfile) {
            appState.currencyCode = currencyCode;
            appState.converterFrom = currencyCode;
            appState.converterTo = currencyCode === 'USD' ? 'XOF' : 'USD';
        }
        appState.onboardingComplete = true;
        dom.dashboardSavingsRate.value = appState.savingsRate;
        dom.dashboardDeadline.value = appState.deadlineDate;
        dom.goalTitle.textContent = goalTitle;
        dom.goalAmountInput.value = goalAmount;
        if (!isEditingProfile) {
            dom.converterFrom.value = appState.converterFrom;
            dom.converterTo.value = appState.converterTo;
        }
        isEditingProfile = false;
        dom.onboardingDeadline.min = getLocalDateString();
        dom.onboardingCurrency.disabled = false;
        dom.onboardingCurrencyNote.classList.add('hidden');
        dom.onboardingBadge.textContent = translate('onboarding.badge');
        dom.onboardingTitle.textContent = translate('onboarding.title');
        dom.onboardingIntro.textContent = translate('onboarding.intro');
        dom.onboardingSubmit.textContent = translate('onboarding.create');
        dom.onboardingCancel.classList.add('hidden');
        updateCurrencyLabels();
        saveState();
        showDashboard();
    });

    /* Les formulaires du plan valident leurs valeurs avant de modifier l’état partagé et son stockage local. */
    dom.savingsRateForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const savingsRate = Number(dom.dashboardSavingsRate.value);
        if (!Number.isFinite(savingsRate) || savingsRate < 0 || savingsRate > 100) {
            dom.savingsRateError.textContent = translate('validation.savingsRate');
            dom.dashboardSavingsRate.focus();
            return;
        }
        dom.savingsRateError.textContent = '';
        appState.savingsRate = savingsRate;
        saveState();
        renderDashboard();
    });

    dom.deadlineForm.addEventListener('submit', (event) => {
        event.preventDefault();
        appState.deadlineDate = dom.dashboardDeadline.value;
        saveState();
        renderDashboard();
    });

    dom.savingsPlanToggle.addEventListener('click', () => {
        const isExpanded = dom.savingsPlanToggle.getAttribute('aria-expanded') === 'true';
        const shouldExpand = !isExpanded;
        const labelKey = shouldExpand ? 'savings.closePlan' : 'savings.openPlan';
        dom.savingsPlanPanel.classList.toggle('hidden', !shouldExpand);
        dom.savingsPlanToggle.setAttribute('aria-expanded', String(shouldExpand));
        dom.savingsPlanToggle.classList.toggle('is-open', shouldExpand);
        dom.savingsPlanToggleLabel.dataset.i18n = labelKey;
        dom.savingsPlanToggleLabel.textContent = translate(labelKey);
    });

    document.querySelectorAll('.rate-preset').forEach((button) => {
        button.addEventListener('click', () => {
            const target = document.getElementById(button.dataset.rateTarget);
            target.value = button.dataset.rate;
            if (target === dom.dashboardSavingsRate) {
                appState.savingsRate = Number(button.dataset.rate);
                dom.savingsRateError.textContent = '';
                saveState();
                renderDashboard();
            }
        });
    });

    dom.txAmount.addEventListener('input', renderIncomeSavingsSuggestion);
    dom.txType.addEventListener('change', renderIncomeSavingsSuggestion);

    // Soumission du formulaire
    dom.form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        const newTx = {
            id: 'tx-' + Date.now(),
            description: dom.txDesc.value.trim(),
            amount: parseFloat(dom.txAmount.value),
            type: dom.txType.value,
            category: dom.txCategory.value,
            date: dom.txDate.value
        };

        appState.transactions.push(newTx);
        saveState();
        renderDashboard();
        renderTransactions();
        renderDonutChart(true);

        dom.txDesc.value = '';
        dom.txAmount.value = '';
        renderIncomeSavingsSuggestion();
    });

    // Suppression fluide d'une transaction avec animation de sortie
    dom.txList.addEventListener('click', (e) => {
        const deleteBtn = e.target.closest('.btn-delete');
        if (!deleteBtn) return;

        const idToDelete = deleteBtn.dataset.id;
        const itemElement = deleteBtn.closest('.tx-item');

        // Déclenche l'animation CSS de sortie avant de supprimer du tableau
        itemElement.classList.add('removing');
        setTimeout(() => {
            appState.transactions = appState.transactions.filter(tx => tx.id !== idToDelete);
            saveState();
            renderDashboard();
            renderTransactions();
            renderDonutChart(true);
        }, 260);
    });

    // Filtres par type (Tout / Revenus / Dépenses)
    dom.filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            dom.filterPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            appState.filterType = pill.dataset.filterType;
            renderTransactions();
        });
    });

    // Filtre par catégorie
    dom.filterCategory.addEventListener('change', (e) => {
        appState.filterCategory = e.target.value;
        renderTransactions();
    });

    dom.txCategory.addEventListener('change', () => {
        clearLocalizedMessage(dom.errorCategory);
        const addingCategory = dom.txCategory.value === ADD_CATEGORY_VALUE;
        dom.customCategoryPanel.classList.toggle('hidden', !addingCategory);
        if (addingCategory) dom.customCategoryName.focus();
    });
    dom.addCategoryBtn.addEventListener('click', addCustomCategory);
    dom.customCategoryName.addEventListener('input', () => {
        clearLocalizedMessage(dom.customCategoryError);
    });
    dom.customCategoryName.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addCustomCategory();
        }
    });

    dom.converterAmount.addEventListener('input', renderCurrencyConverter);
    dom.converterToggle.addEventListener('click', () => {
        const isExpanded = dom.converterToggle.getAttribute('aria-expanded') === 'true';
        dom.converterToggle.setAttribute('aria-expanded', String(!isExpanded));
        dom.converterSection.classList.toggle('hidden', isExpanded);
        if (!isExpanded) {
            loadExchangeRates();
            dom.converterAmount.focus();
        }
    });
    dom.converterFrom.addEventListener('change', () => {
        appState.converterFrom = dom.converterFrom.value;
        saveState();
        renderCurrencyConverter();
    });
    dom.converterTo.addEventListener('change', () => {
        appState.converterTo = dom.converterTo.value;
        saveState();
        renderCurrencyConverter();
    });
    dom.converterSwap.addEventListener('click', () => {
        const currentFrom = dom.converterFrom.value;
        dom.converterFrom.value = dom.converterTo.value;
        dom.converterTo.value = currentFrom;
        appState.converterFrom = dom.converterFrom.value;
        appState.converterTo = dom.converterTo.value;
        saveState();
        renderCurrencyConverter();
        dom.converterAmount.focus();
    });

    dom.onboardingCurrency.addEventListener('change', () => {
        updateCurrencyLabels(dom.onboardingCurrency.value);
    });

    // Modification du titre de l'objectif
    dom.goalTitle.addEventListener('blur', () => {
        appState.goalTitle = dom.goalTitle.textContent.trim() || 'Objectif d’épargne';
        saveState();
    });

    // Bascule mode clair / mode sombre
    dom.themeToggle.addEventListener('click', () => {
        appState.theme = appState.theme === 'light' ? 'dark' : 'light';
        applyTheme(appState.theme);
        saveState();
        renderDonutChart(false); // Redessine le texte central sans rejouer tout le tracé
    });

    dom.balanceVisibilityToggle.addEventListener('click', () => {
        appState.balanceHidden = !appState.balanceHidden;
        saveState();
        renderDashboard();
    });

    // Réinitialisation complète
    dom.resetBtn.addEventListener('click', () => {
        if (confirm(translate('confirm.reset'))) {
            appState.transactions = [];
            saveState();
            renderDashboard();
            renderTransactions();
            renderDonutChart(true);
        }
    });
}

/* ==================== 10. INITIALISATION ==================== */
/* Restaure les préférences avant d’attacher les événements, puis affiche l’écran adapté à l’état de première visite. */
function init() {
    loadState();

    applyTheme(appState.theme);
    populateCurrencyOptions(DEFAULT_CURRENCY_CODES);
    dom.onboardingCurrency.value = appState.currencyCode;
    dom.converterFrom.value = appState.converterFrom;
    dom.converterTo.value = appState.converterTo;
    dom.goalAmountInput.value = appState.goalAmount;
    dom.dashboardSavingsRate.value = appState.savingsRate;
    dom.dashboardDeadline.value = appState.deadlineDate;
    dom.goalTitle.textContent = isDefaultGoalTitle(appState.goalTitle)
        ? translate('goal.defaultTitle')
        : appState.goalTitle;
    updateCurrencyLabels();
    populateCategoryOptions();
    dom.txDate.value = getLocalDateString();
    dom.onboardingDeadline.min = getLocalDateString();

    setupEventListeners();
    if (appState.onboardingComplete) {
        showDashboard();
    } else {
        document.body.classList.add('onboarding-active');
        dom.appHeader.classList.remove('hidden');
        dom.onboardingView.classList.remove('hidden');
    }
    setupScrollReveal();
    dom.moduleFallback.classList.add('hidden');
}

/* Charge la police de marque en tâche différée pour que sa feuille distante ne retarde ni le rendu ni l’usage initial. */
function loadPreferredFont() {
    const fontStylesheet = document.createElement('link');
    fontStylesheet.rel = 'stylesheet';
    fontStylesheet.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
    document.head.appendChild(fontStylesheet);
}

window.addEventListener('languagechange', () => {
    if (appInitialized) refreshLocalizedContent();
});

init();
appInitialized = true;

if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(loadPreferredFont, { timeout: 1500 });
} else {
    window.setTimeout(loadPreferredFont, 250);
}