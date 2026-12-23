/* ==========================================================================
   KuizPintar — Logik Aplikasi & Penyimpanan Lokal (localStorage)
   ========================================================================== */

const STORAGE_KEYS = {
    QUESTIONS: 'kuizpintar_questions_v9',
    SESSION: 'kuizpintar_session_v1',
    RESULTS: 'kuizpintar_results_v1',
    UI_STATE: 'kuizpintar_ui_state_v1'
};

const apiKey = ""; // Disediakan secara automatik oleh persekitaran jika digunakan

// Koleksi contoh soalan Sejarah 1249/1 (dimuatkan jika storan kosong)
const DEFAULT_SAMPLE_QUESTIONS = [
    {
        id: 'sej-1249-1',
        type: 'objektif',
        question: 'Gambar berikut merupakan inskripsi yang terdapat dalam kerajaan Srivijaya: Inskripsi Telaga Batu.\nApakah kepentingan inskripsi tersebut?',
        options: {
            A: 'Menerangkan peraturan kerajaan',
            B: 'Memperakui perjanjian perdamaian',
            C: 'Mencatat salasilah keturunan pemimpin',
            D: 'Memperkukuh kesetiaan kepada pemerintah'
        },
        answer: 'D',
        marks: 1,
        explanation: 'Inskripsi Telaga Batu digunakan dalam upacara persetiaan untuk memperkukuh taat setia rakyat dan pembesar kepada pemerintah Srivijaya.',
        tips: 'Ingat: Inskripsi = Batu bersurat. Telaga Batu = Sumpah setia kepada raja.',
        needsReview: false
    },
    {
        id: 'sej-1249-2',
        type: 'objektif',
        question: 'Pilih padanan yang betul berkaitan peranan pembesar pada zaman Kesultanan Melayu Melaka.',
        options: {
            A: 'Bendahara — Menjadi penasihat raja',
            B: 'Laksamana — Mengurus perbendaharaan negara',
            C: 'Syahbandar — Menjaga ketenteraman di laut',
            D: 'Penghulu Bendahari — Mengutip cukai di pelabuhan'
        },
        answer: 'A',
        marks: 1,
        explanation: 'Bendahara merupakan ketua pentadbir dan penasihat utama raja.',
        tips: 'Padanan tepat: Bendahara = Penasihat raja / Ketua pentadbir.',
        needsReview: false
    },
    {
        id: 'sej-1249-3',
        type: 'objektif',
        question: 'Mengapakah Revolusi Keagungan berlaku di England pada tahun 1688?\nI   Mengembalikan hak rakyat\nII  Menentang penjajahan asing\nIII Menolak pelaksanaan Akta Setem\nIV  Menegakkan kedaulatan Parlimen',
        options: {
            A: 'I dan II',
            B: 'I dan IV',
            C: 'II dan III',
            D: 'III dan IV'
        },
        answer: 'B',
        marks: 1,
        explanation: 'Revolusi Keagungan (1688) di England bertujuan menegakkan kedaulatan Parlimen dan hak asasi rakyat.',
        tips: 'Revolusi Keagungan 1688 = Hak rakyat & kedaulatan Parlimen.',
        needsReview: false
    }
];

const app = {
    questions: [],
    session: {
        activeQuestions: [],
        currentIndex: 0,
        userAnswers: {},
        results: [],
        filter: 'all'
    },
    uiState: {
        view: 'home',
        search: '',
        filter: 'all'
    },

    /**
     * Inisialisasi aplikasi dan muat semula semua data daripada localStorage
     */
    init() {
        this.loadFromStorage();
        this.restoreUiFilters();
        this.updateHomeStats();
        this.updateResumeButton();

        // Pulihkan paparan terakhir jika sesi atau keputusan tersimpan
        if (this.uiState.view === 'quiz' && this.session.activeQuestions.length > 0) {
            this.navigate('quiz', false);
            this.renderCurrentQuestion();
        } else if (this.uiState.view === 'results' && this.session.results.length > 0) {
            this.renderResultsSummary();
            this.filterResults(this.session.filter || 'all', false);
            this.navigate('results', false);
        } else if (this.uiState.view === 'manage') {
            this.navigate('manage', false);
        } else {
            this.navigate('home', false);
        }

        lucide.createIcons();
    },

    /**
     * Memuatkan koleksi soalan, sesi kuiz, keputusan dan keadaan UI dari localStorage
     */
    loadFromStorage() {
        try {
            const savedQuestions = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
            if (savedQuestions !== null) {
                const parsed = JSON.parse(savedQuestions);
                this.questions = Array.isArray(parsed) ? parsed : [];
            } else {
                this.questions = [...DEFAULT_SAMPLE_QUESTIONS];
                this.saveQuestionsToStorage();
            }
        } catch (err) {
            console.error('Gagal memuatkan koleksi soalan:', err);
            this.questions = [...DEFAULT_SAMPLE_QUESTIONS];
        }

        try {
            const savedSession = localStorage.getItem(STORAGE_KEYS.SESSION);
            if (savedSession) {
                const parsedSession = JSON.parse(savedSession);
                this.session.activeQuestions = Array.isArray(parsedSession.activeQuestions) ? parsedSession.activeQuestions : [];
                this.session.currentIndex = Number.isInteger(parsedSession.currentIndex) ? parsedSession.currentIndex : 0;
                this.session.userAnswers = parsedSession.userAnswers && typeof parsedSession.userAnswers === 'object' ? parsedSession.userAnswers : {};
            }
        } catch (err) {
            console.error('Gagal memuatkan sesi kuiz:', err);
        }

        try {
            const savedResults = localStorage.getItem(STORAGE_KEYS.RESULTS);
            if (savedResults) {
                const parsedResults = JSON.parse(savedResults);
                this.session.results = Array.isArray(parsedResults.results) ? parsedResults.results : [];
                this.session.filter = parsedResults.filter || 'all';
            }
        } catch (err) {
            console.error('Gagal memuatkan keputusan kuiz:', err);
        }

        try {
            const savedUi = localStorage.getItem(STORAGE_KEYS.UI_STATE);
            if (savedUi) {
                const parsedUi = JSON.parse(savedUi);
                this.uiState = { ...this.uiState, ...parsedUi };
            }
        } catch (err) {
            console.error('Gagal memuatkan keadaan UI:', err);
        }
    },

    /**
     * Simpan koleksi soalan ke localStorage
     */
    saveQuestionsToStorage() {
        try {
            localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(this.questions));
        } catch (err) {
            this.showToast('Amaran: Ruang storan lokal penuh.', 'error');
        }
        this.updateHomeStats();
    },

    /**
     * Simpan sesi kuiz aktif ke localStorage
     */
    saveSessionToStorage() {
        try {
            const payload = {
                activeQuestions: this.session.activeQuestions,
                currentIndex: this.session.currentIndex,
                userAnswers: this.session.userAnswers,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(payload));
        } catch (err) {
            console.error('Gagal menyimpan sesi kuiz:', err);
        }
        this.updateResumeButton();
    },

    /**
     * Padam sesi kuiz aktif daripada localStorage
     */
    clearSessionStorage() {
        try {
            localStorage.removeItem(STORAGE_KEYS.SESSION);
        } catch (err) {
            console.error('Gagal memadam sesi kuiz:', err);
        }
        this.updateResumeButton();
    },

    /**
     * Simpan keputusan semakan ke localStorage
     */
    saveResultsToStorage() {
        try {
            const payload = {
                results: this.session.results,
                filter: this.session.filter,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify(payload));
        } catch (err) {
            console.error('Gagal menyimpan keputusan:', err);
        }
    },

    /**
     * Simpan keadaan UI (paparan, carian, penapis) ke localStorage
     */
    saveUiStateToStorage() {
        try {
            localStorage.setItem(STORAGE_KEYS.UI_STATE, JSON.stringify(this.uiState));
        } catch (err) {
            console.error('Gagal menyimpan keadaan UI:', err);
        }
    },

    restoreUiFilters() {
        const searchEl = document.getElementById('manage-search');
        const filterEl = document.getElementById('manage-filter');
        if (searchEl) searchEl.value = this.uiState.search || '';
        if (filterEl) filterEl.value = this.uiState.filter || 'all';
    },

    updateResumeButton() {
        const btn = document.getElementById('btn-resume-session');
        if (!btn) return;
        const hasSession = Array.isArray(this.session.activeQuestions) && this.session.activeQuestions.length > 0;
        btn.classList.toggle('hidden', !hasSession);
    },

    resumeSavedSession() {
        if (!this.session.activeQuestions.length) {
            this.showToast('Tiada sesi kuiz tersimpan.', 'info');
            return;
        }
        this.session.currentIndex = Math.min(
            Math.max(0, this.session.currentIndex),
            this.session.activeQuestions.length - 1
        );
        this.navigate('quiz');
        this.renderCurrentQuestion();
    },

    updateHomeStats() {
        const total = this.questions.length;
        const obj = this.questions.filter(q => q.type === 'objektif').length;
        document.getElementById('stat-total').textContent = total;
        document.getElementById('stat-obj').textContent = obj;
        document.getElementById('manage-count').textContent = total;
    },

    navigate(viewName, scroll = true) {
        ['home', 'manage', 'quiz', 'results'].forEach(v => {
            const el = document.getElementById(`view-${v}`);
            if (el) el.classList.add('hidden');
        });
        const target = document.getElementById(`view-${viewName}`);
        if (target) target.classList.remove('hidden');

        this.uiState.view = viewName;
        this.saveUiStateToStorage();

        if (viewName === 'manage') this.renderManageList();
        if (viewName === 'home') {
            this.updateHomeStats();
            this.updateResumeButton();
        }
        if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
        lucide.createIcons();
    },

    showLoading(text = 'Memproses dengan AI...') {
        document.getElementById('loading-text').textContent = text;
        document.getElementById('loading-overlay').classList.remove('hidden');
    },

    hideLoading() {
        document.getElementById('loading-overlay').classList.add('hidden');
    },

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        const colors = {
            success: 'bg-emerald-600 text-white',
            error: 'bg-rose-600 text-white',
            info: 'bg-slate-800 text-white'
        };
        toast.className = `px-4 py-3 rounded-xl shadow-lg text-xs font-semibold fade-in pointer-events-auto ${colors[type] || colors.info}`;
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    async callGeminiJSON(prompt, schema) {
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
        const payload = {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: schema
            }
        };

        let delay = 1000;
        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const result = await response.json();
                const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
                if (text) return JSON.parse(text);
                throw new Error('Respons AI kosong');
            } catch (err) {
                if (attempt === 2) throw err;
                await new Promise(r => setTimeout(r, delay));
                delay *= 2;
            }
        }
    },

    // --- PENGURUSAN KOLEKSI ---
    renderManageList() {
        const searchInput = document.getElementById('manage-search');
        const filterSelect = document.getElementById('manage-filter');
        const query = (searchInput.value || '').toLowerCase();
        const filter = filterSelect.value;

        this.uiState.search = searchInput.value || '';
        this.uiState.filter = filter;
        this.saveUiStateToStorage();

        const container = document.getElementById('manage-list');
        container.innerHTML = '';

        const filtered = this.questions.filter(q => {
            const matchQuery = q.question.toLowerCase().includes(query) || (q.answer || '').toLowerCase().includes(query);
            if (filter === 'objektif') return matchQuery && q.type === 'objektif';
            if (filter === 'subjektif') return matchQuery && q.type === 'subjektif';
            if (filter === 'review') return matchQuery && q.needsReview;
            return matchQuery;
        });

        if (filtered.length === 0) {
            container.innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">Tiada soalan dijumpai.</div>`;
            return;
        }

        filtered.forEach(q => {
            const el = document.createElement('div');
            el.className = 'bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4';
            el.innerHTML = `
                <div class="space-y-1.5 flex-1">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold uppercase">${q.type}</span>
                        <span class="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">${q.marks} markah</span>
                        ${q.needsReview ? '<span class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-bold">Perlu Pengesahan</span>' : ''}
                    </div>
                    <p class="text-sm font-semibold text-slate-900 whitespace-pre-wrap">${this.escapeHtml(q.question)}</p>
                    <p class="text-xs text-emerald-700 font-medium">Skema: ${this.escapeHtml(q.answer)}</p>
                </div>
                <button onclick="app.deleteQuestion('${q.id}')" class="self-end sm:self-start px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition flex items-center gap-1">
                    <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Padam
                </button>
            `;
            container.appendChild(el);
        });
        lucide.createIcons();
    },

    deleteQuestion(id) {
        this.questions = this.questions.filter(q => q.id !== id);
        this.saveQuestionsToStorage();
        this.renderManageList();
        this.showToast('Soalan telah dipadam.', 'info');
    },

    clearAllQuestions() {
        if (this.questions.length === 0) return;
        this.questions = [];
        this.saveQuestionsToStorage();
        this.renderManageList();
        this.showToast('Semua soalan telah dikosongkan.', 'info');
    },

    // --- EKSPORT & IMPORT JSON ---
    exportQuestions() {
        if (this.questions.length === 0) {
            this.showToast('Tiada soalan untuk dieksport.', 'info');
            return;
        }
        try {
            const payload = {
                app: 'KuizPintar',
                version: 1,
                exportedAt: new Date().toISOString(),
                total: this.questions.length,
                questions: this.questions
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `kuizpintar-koleksi-${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            this.showToast(`${this.questions.length} soalan berjaya dieksport.`, 'success');
        } catch (err) {
            console.error(err);
            this.showToast('Gagal mengeksport koleksi soalan.', 'error');
        }
    },

    triggerImportQuestions() {
        const input = document.getElementById('import-questions-input');
        input.value = '';
        input.click();
    },

    handleImportQuestions(event) {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const raw = JSON.parse(String(e.target.result || ''));
                const list = Array.isArray(raw) ? raw : (Array.isArray(raw?.questions) ? raw.questions : null);
                if (!list) {
                    this.showToast('Format fail JSON tidak sah.', 'error');
                    return;
                }

                const existingIds = new Set(this.questions.map(q => q.id));
                let added = 0;

                const normalized = list
                    .filter(q => q && typeof q.question === 'string' && q.question.trim() !== '')
                    .map((q, idx) => {
                        const type = q.type === 'subjektif' ? 'subjektif' : 'objektif';
                        let id = q.id ? String(q.id) : `imp-${Date.now()}-${idx}`;
                        if (existingIds.has(id)) id = `${id}-${Date.now()}-${idx}`;
                        existingIds.add(id);
                        added++;

                        return {
                            id,
                            type,
                            question: q.question.trim(),
                            options: type === 'objektif' ? {
                                A: String(q.options?.A || ''),
                                B: String(q.options?.B || ''),
                                C: String(q.options?.C || ''),
                                D: String(q.options?.D || '')
                            } : {},
                            answer: String(q.answer || ''),
                            marks: Math.max(1, parseInt(q.marks, 10) || (type === 'subjektif' ? 2 : 1)),
                            explanation: String(q.explanation || ''),
                            whyOthersWrong: String(q.whyOthersWrong || ''),
                            tips: String(q.tips || ''),
                            keyFact: String(q.keyFact || ''),
                            needsReview: Boolean(q.needsReview)
                        };
                    });

                if (added === 0) {
                    this.showToast('Tiada soalan sah ditemui dalam fail.', 'error');
                    return;
                }

                this.questions = [...normalized, ...this.questions];
                this.saveQuestionsToStorage();
                this.renderManageList();
                this.showToast(`${added} soalan berjaya diimport!`, 'success');
            } catch (err) {
                console.error(err);
                this.showToast('Gagal membaca fail JSON.', 'error');
            }
        };
        reader.readAsText(file);
    },

    // --- TAMBAH SOALAN MANUAL ---
    openAddQuestionModal() {
        document.getElementById('add-q-type').value = 'objektif';
        document.getElementById('add-q-marks').value = '1';
        document.getElementById('add-q-text').value = '';
        document.getElementById('add-q-opt-a').value = '';
        document.getElementById('add-q-opt-b').value = '';
        document.getElementById('add-q-opt-c').value = '';
        document.getElementById('add-q-opt-d').value = '';
        document.getElementById('add-q-ans-obj').value = 'A';
        document.getElementById('add-q-ans-subj').value = '';
        document.getElementById('add-q-exp').value = '';
        document.getElementById('add-q-tips').value = '';
        this.toggleAddQuestionType();
        document.getElementById('modal-add-question').classList.remove('hidden');
        lucide.createIcons();
    },

    closeAddQuestionModal() {
        document.getElementById('modal-add-question').classList.add('hidden');
    },

    toggleAddQuestionType() {
        const type = document.getElementById('add-q-type').value;
        const optsWrap = document.getElementById('add-q-options-wrap');
        const ansObj = document.getElementById('add-q-ans-obj');
        const ansSubj = document.getElementById('add-q-ans-subj');
        const marksInput = document.getElementById('add-q-marks');

        if (type === 'objektif') {
            optsWrap.classList.remove('hidden');
            ansObj.classList.remove('hidden');
            ansSubj.classList.add('hidden');
            if (parseInt(marksInput.value, 10) === 2) marksInput.value = '1';
        } else {
            optsWrap.classList.add('hidden');
            ansObj.classList.add('hidden');
            ansSubj.classList.remove('hidden');
            if (parseInt(marksInput.value, 10) === 1) marksInput.value = '2';
        }
    },

    saveManualQuestion() {
        const type = document.getElementById('add-q-type').value;
        const marks = Math.max(1, parseInt(document.getElementById('add-q-marks').value, 10) || 1);
        const question = document.getElementById('add-q-text').value.trim();
        const explanation = document.getElementById('add-q-exp').value.trim();
        const tips = document.getElementById('add-q-tips').value.trim();

        if (!question) {
            this.showToast('Sila masukkan teks soalan.', 'error');
            return;
        }

        let newQ;
        if (type === 'objektif') {
            const A = document.getElementById('add-q-opt-a').value.trim();
            const B = document.getElementById('add-q-opt-b').value.trim();
            const C = document.getElementById('add-q-opt-c').value.trim();
            const D = document.getElementById('add-q-opt-d').value.trim();
            if (!A || !B || !C || !D) {
                this.showToast('Sila lengkapkan pilihan jawapan A, B, C, dan D.', 'error');
                return;
            }
            newQ = {
                id: 'manual-' + Date.now(),
                type: 'objektif',
                question,
                options: { A, B, C, D },
                answer: document.getElementById('add-q-ans-obj').value,
                marks,
                explanation,
                tips,
                needsReview: false
            };
        } else {
            const answer = document.getElementById('add-q-ans-subj').value.trim();
            if (!answer) {
                this.showToast('Sila masukkan skema jawapan subjektif.', 'error');
                return;
            }
            newQ = {
                id: 'manual-' + Date.now(),
                type: 'subjektif',
                question,
                options: {},
                answer,
                marks,
                explanation,
                tips,
                needsReview: false
            };
        }

        this.questions.unshift(newQ);
        this.saveQuestionsToStorage();
        this.renderManageList();
        this.closeAddQuestionModal();
        this.showToast('Soalan berjaya ditambah ke storan lokal!', 'success');
    },

    // --- GACHA MODAL ---
    openGachaModal() {
        const max = this.questions.length;
        if (max === 0) {
            this.showToast('Koleksi soalan masih kosong.', 'info');
            return;
        }
        document.getElementById('gacha-max-count').textContent = max;
        const input = document.getElementById('gacha-custom-input');
        input.max = max;
        input.value = Math.min(5, max);
        document.getElementById('gacha-error').classList.add('hidden');
        document.getElementById('modal-gacha').classList.remove('hidden');
    },

    closeGachaModal() {
        document.getElementById('modal-gacha').classList.add('hidden');
    },

    setGachaCount(num) {
        const max = this.questions.length;
        document.getElementById('gacha-custom-input').value = Math.min(num, max);
        document.getElementById('gacha-error').classList.add('hidden');
    },

    startGachaSession() {
        const max = this.questions.length;
        const count = parseInt(document.getElementById('gacha-custom-input').value, 10);
        const errEl = document.getElementById('gacha-error');

        if (isNaN(count) || count < 1) {
            errEl.textContent = 'Sila masukkan sekurang-kurangnya 1 soalan.';
            errEl.classList.remove('hidden');
            return;
        }
        if (count > max) {
            errEl.textContent = `Jumlah melebihi koleksi (${max} soalan tersedia).`;
            errEl.classList.remove('hidden');
            return;
        }

        const shuffled = [...this.questions];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        this.closeGachaModal();
        this.startQuizWithQuestions(shuffled.slice(0, count));
    },

    // --- SESI KUIZ ---
    startQuizWithQuestions(qList) {
        this.session.activeQuestions = qList;
        this.session.currentIndex = 0;
        this.session.userAnswers = {};
        this.session.results = [];
        this.saveSessionToStorage();
        this.navigate('quiz');
        this.renderCurrentQuestion();
    },

    isQuestionAnswered(qId) {
        const ans = this.session.userAnswers[qId];
        return ans !== undefined && String(ans).trim() !== '';
    },

    renderCurrentQuestion() {
        const qs = this.session.activeQuestions;
        const idx = this.session.currentIndex;
        const q = qs[idx];
        const total = qs.length;

        document.getElementById('quiz-progress-badge').textContent = `${idx + 1} / ${total}`;
        document.getElementById('quiz-type-badge').textContent = q.type === 'objektif' ? 'Soalan Objektif' : 'Soalan Subjektif';
        document.getElementById('quiz-question-text').textContent = q.question;
        document.getElementById('quiz-question-marks').textContent = `${q.marks} markah`;
        document.getElementById('quiz-progress-bar').style.width = `${((idx + 1) / total) * 100}%`;

        const objContainer = document.getElementById('quiz-options-container');
        const subjContainer = document.getElementById('quiz-subjective-container');

        if (q.type === 'objektif') {
            objContainer.classList.remove('hidden');
            subjContainer.classList.add('hidden');
            objContainer.innerHTML = '';
            const savedAns = this.session.userAnswers[q.id];

            ['A', 'B', 'C', 'D'].forEach(key => {
                const text = q.options?.[key];
                if (!text) return;
                const isSelected = savedAns === key;
                const btn = document.createElement('button');
                btn.onclick = () => this.selectObjectiveAnswer(key);
                btn.className = `w-full text-left p-4 rounded-xl border-2 transition flex items-start gap-3 ${
                    isSelected
                        ? 'border-brand-600 bg-brand-50 text-brand-900 shadow-sm'
                        : 'border-slate-200 hover:border-brand-300 hover:bg-slate-50 text-slate-700'
                }`;
                btn.innerHTML = `
                    <span class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                        isSelected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                    }">${key}</span>
                    <span class="text-sm sm:text-base font-medium pt-0.5">${this.escapeHtml(text)}</span>
                `;
                objContainer.appendChild(btn);
            });
        } else {
            objContainer.classList.add('hidden');
            subjContainer.classList.remove('hidden');
            document.getElementById('quiz-subjective-input').value = this.session.userAnswers[q.id] || '';
        }

        document.getElementById('btn-prev-q').disabled = idx === 0;
        const answeredCount = qs.filter(item => this.isQuestionAnswered(item.id)).length;
        document.getElementById('quiz-answered-count').textContent = answeredCount;
        document.getElementById('quiz-total-count').textContent = total;

        const btnNext = document.getElementById('btn-next-q');
        const btnSubmit = document.getElementById('btn-submit-quiz');

        if (idx === total - 1) {
            btnNext.classList.add('hidden');
            btnSubmit.classList.remove('hidden');
        } else {
            btnNext.classList.remove('hidden');
            btnSubmit.classList.add('hidden');
        }
        btnSubmit.disabled = answeredCount === 0;
        document.getElementById('btn-submit-top').disabled = answeredCount === 0;

        const navGrid = document.getElementById('quiz-nav-grid');
        navGrid.innerHTML = '';
        qs.forEach((item, i) => {
            const done = this.isQuestionAnswered(item.id);
            const isCurrent = i === idx;
            const dot = document.createElement('button');
            dot.onclick = () => {
                this.session.currentIndex = i;
                this.saveSessionToStorage();
                this.renderCurrentQuestion();
            };
            dot.className = `w-9 h-9 rounded-lg text-xs font-bold transition flex items-center justify-center ${
                isCurrent ? 'ring-2 ring-brand-600 ring-offset-2 ' : ''
            }${
                done ? 'bg-emerald-500 text-white hover:bg-emerald-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`;
            dot.textContent = i + 1;
            navGrid.appendChild(dot);
        });
    },

    selectObjectiveAnswer(key) {
        const q = this.session.activeQuestions[this.session.currentIndex];
        this.session.userAnswers[q.id] = key;
        this.saveSessionToStorage();
        this.renderCurrentQuestion();
    },

    saveCurrentSubjectiveAnswer() {
        const q = this.session.activeQuestions[this.session.currentIndex];
        this.session.userAnswers[q.id] = document.getElementById('quiz-subjective-input').value;
        this.saveSessionToStorage();

        const qs = this.session.activeQuestions;
        const answeredCount = qs.filter(item => this.isQuestionAnswered(item.id)).length;
        document.getElementById('quiz-answered-count').textContent = answeredCount;
        document.getElementById('btn-submit-quiz').disabled = answeredCount === 0;
        document.getElementById('btn-submit-top').disabled = answeredCount === 0;

        const navButtons = document.getElementById('quiz-nav-grid').children;
        if (navButtons[this.session.currentIndex]) {
            const done = this.isQuestionAnswered(q.id);
            navButtons[this.session.currentIndex].className = navButtons[this.session.currentIndex].className
                .replace(/bg-(emerald-500|slate-100) text-(white|slate-600)/g, done ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600');
        }
    },

    prevQuestion() {
        if (this.session.currentIndex > 0) {
            this.session.currentIndex--;
            this.saveSessionToStorage();
            this.renderCurrentQuestion();
        }
    },

    nextQuestion() {
        if (this.session.currentIndex < this.session.activeQuestions.length - 1) {
            this.session.currentIndex++;
            this.saveSessionToStorage();
            this.renderCurrentQuestion();
        }
    },

    confirmExitQuiz() {
        this.saveSessionToStorage();
        this.navigate('home');
        this.showToast('Sesi kuiz disimpan ke storan lokal.', 'info');
    },

    // --- SEMAKAN & KEPUTUSAN ---
    async submitQuiz() {
        const allQs = this.session.activeQuestions;
        const answeredCount = allQs.filter(q => this.isQuestionAnswered(q.id)).length;
        if (answeredCount === 0) {
            this.showToast('Sila jawab sekurang-kurangnya 1 soalan sebelum menyemak.', 'error');
            return;
        }

        this.showLoading('Menyemak jawapan & menyimpan keputusan...');

        try {
            const results = [];
            for (const q of allQs) {
                const userAns = String(this.session.userAnswers[q.id] || '').trim();
                if (!userAns) {
                    results.push({
                        questionObj: q,
                        userAnswer: '',
                        isCorrect: false,
                        isUnanswered: true,
                        earnedMarks: 0,
                        feedback: q.explanation || `Soalan ini tidak dijawab. Jawapan sebenar ialah ${q.answer}.`,
                        whyOthersWrong: q.whyOthersWrong || '',
                        tips: q.tips || 'Ulang kaji konsep utama bagi soalan ini.',
                        keyFact: q.keyFact || ''
                    });
                } else if (q.type === 'objektif') {
                    const correctAns = String(q.answer || '').trim().toUpperCase();
                    const isCorrect = userAns.toUpperCase() === correctAns;
                    results.push({
                        questionObj: q,
                        userAnswer: userAns,
                        isCorrect,
                        isUnanswered: false,
                        earnedMarks: isCorrect ? q.marks : 0,
                        feedback: q.explanation || (isCorrect ? 'Jawapan anda tepat mengikut skema.' : `Jawapan sebenar ialah ${correctAns}.`),
                        whyOthersWrong: q.whyOthersWrong || '',
                        tips: q.tips || 'Ulang kaji konsep utama bagi soalan ini.',
                        keyFact: q.keyFact || ''
                    });
                } else {
                    try {
                        const prompt = `Semak jawapan subjektif Sejarah SPM ini.\nSoalan: ${q.question}\nMarkah: ${q.marks}\nSkema: ${q.answer}\nJawapan Pelajar: ${userAns}`;
                        const schema = {
                            type: "OBJECT",
                            properties: {
                                earnedMarks: { type: "INTEGER" },
                                isCorrect: { type: "BOOLEAN" },
                                feedback: { type: "STRING" },
                                tips: { type: "STRING" },
                                keyFact: { type: "STRING" }
                            },
                            required: ["earnedMarks", "isCorrect", "feedback", "tips", "keyFact"]
                        };
                        const graded = await this.callGeminiJSON(prompt, schema);
                        results.push({
                            questionObj: q,
                            userAnswer: userAns,
                            isCorrect: graded.isCorrect,
                            isUnanswered: false,
                            earnedMarks: Math.min(q.marks, Math.max(0, graded.earnedMarks)),
                            feedback: graded.feedback,
                            whyOthersWrong: '',
                            tips: graded.tips,
                            keyFact: graded.keyFact || ''
                        });
                    } catch (e) {
                        results.push({
                            questionObj: q,
                            userAnswer: userAns,
                            isCorrect: userAns.toLowerCase() === String(q.answer).toLowerCase(),
                            isUnanswered: false,
                            earnedMarks: 0,
                            feedback: `Skema rujukan: ${q.answer}.`,
                            whyOthersWrong: '',
                            tips: q.tips || 'Bandingkan jawapan anda dengan skema.',
                            keyFact: ''
                        });
                    }
                }
            }

            this.session.results = results;
            this.session.filter = 'all';
            this.saveResultsToStorage();
            this.clearSessionStorage();

            this.renderResultsSummary();
            this.filterResults('all', false);
            this.navigate('results');
        } finally {
            this.hideLoading();
        }
    },

    renderResultsSummary() {
        const res = this.session.results;
        const totalMarks = res.reduce((sum, r) => sum + r.questionObj.marks, 0);
        const earnedMarks = res.reduce((sum, r) => sum + r.earnedMarks, 0);
        const correctCount = res.filter(r => r.isCorrect).length;
        const wrongCount = res.length - correctCount;
        const accuracy = res.length > 0 ? Math.round((correctCount / res.length) * 100) : 0;

        document.getElementById('res-marks').textContent = `${earnedMarks}/${totalMarks}`;
        document.getElementById('res-correct').textContent = correctCount;
        document.getElementById('res-wrong').textContent = wrongCount;
        document.getElementById('res-accuracy').textContent = `${accuracy}%`;
        document.getElementById('btn-retry-wrong').style.display = wrongCount > 0 ? 'flex' : 'none';
    },

    filterResults(filter, persist = true) {
        this.session.filter = filter;
        if (persist) this.saveResultsToStorage();

        ['all', 'wrong', 'correct'].forEach(f => {
            const btn = document.getElementById(`filter-btn-${f}`);
            btn.className = f === filter
                ? 'px-4 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-sm transition'
                : 'px-4 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
        });

        const list = document.getElementById('results-list');
        list.innerHTML = '';

        const filtered = this.session.results.filter(r => {
            if (filter === 'correct') return r.isCorrect;
            if (filter === 'wrong') return !r.isCorrect;
            return true;
        });

        if (filtered.length === 0) {
            list.innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">Tiada soalan dalam kategori ini.</div>`;
            return;
        }

        filtered.forEach(r => {
            const q = r.questionObj;
            const resIndex = this.session.results.indexOf(r);
            const card = document.createElement('div');
            card.className = `bg-white rounded-2xl border p-5 sm:p-6 space-y-4 shadow-sm ${r.isCorrect ? 'border-emerald-200' : 'border-rose-200'}`;
            card.innerHTML = `
                <div class="flex items-start justify-between gap-3">
                    <div class="flex items-center gap-2">
                        <span class="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${r.isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
                            <i data-lucide="${r.isCorrect ? 'check-circle-2' : 'x-circle'}" class="w-3.5 h-3.5"></i>
                            ${r.isCorrect ? 'Betul' : 'Salah'}
                        </span>
                        <span class="text-xs font-semibold text-slate-500">${r.earnedMarks}/${q.marks} markah</span>
                    </div>
                    ${q.type === 'objektif' ? `
                        <button onclick="app.generateDeepExplanation(${resIndex})" class="px-2.5 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 text-[11px] font-semibold transition flex items-center gap-1">
                            <i data-lucide="sparkles" class="w-3 h-3"></i> Analisis AI (KSSM)
                        </button>
                    ` : ''}
                </div>
                <p class="text-sm sm:text-base font-bold text-slate-900 whitespace-pre-wrap">${this.escapeHtml(q.question)}</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div class="p-3 rounded-xl border ${r.isCorrect ? 'bg-emerald-50/60 border-emerald-200' : 'bg-rose-50/60 border-rose-200'}">
                        <p class="text-[11px] font-bold uppercase tracking-wider ${r.isCorrect ? 'text-emerald-700' : 'text-rose-700'}">Jawapan Anda</p>
                        <p class="font-semibold ${r.isUnanswered ? 'text-rose-600 italic' : 'text-slate-900'} mt-1">${r.isUnanswered ? 'Tidak dijawab' : `${this.escapeHtml(r.userAnswer)} ${q.type === 'objektif' && q.options?.[r.userAnswer] ? '— ' + this.escapeHtml(q.options[r.userAnswer]) : ''}`}</p>
                    </div>
                    <div class="p-3 rounded-xl border bg-slate-50 border-slate-200">
                        <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Jawapan Sebenar</p>
                        <p class="font-semibold text-emerald-700 mt-1">${this.escapeHtml(q.answer)} ${q.type === 'objektif' && q.options?.[q.answer] ? '— ' + this.escapeHtml(q.options[q.answer]) : ''}</p>
                    </div>
                </div>
                <div class="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 space-y-2.5 text-xs sm:text-sm">
                    <div>
                        <span class="font-bold text-indigo-900">Mengapa Jawapan Ini Betul: </span>
                        <span class="text-indigo-800">${this.escapeHtml(r.feedback)}</span>
                    </div>
                    ${r.whyOthersWrong ? `
                        <div class="pt-1 border-t border-indigo-100/80">
                            <span class="font-bold text-rose-800">Mengapa Pilihan Lain Salah: </span>
                            <span class="text-slate-700 whitespace-pre-wrap">${this.escapeHtml(r.whyOthersWrong)}</span>
                        </div>
                    ` : ''}
                    <div class="pt-1 border-t border-indigo-100/80">
                        <span class="font-bold text-amber-800">Tips Mengingat: </span>
                        <span class="text-amber-900">${this.escapeHtml(r.tips)}</span>
                    </div>
                    ${r.keyFact ? `
                        <div class="pt-1 border-t border-indigo-100/80">
                            <span class="font-bold text-emerald-800">Fakta Penting (SPM): </span>
                            <span class="text-emerald-900">${this.escapeHtml(r.keyFact)}</span>
                        </div>
                    ` : ''}
                </div>
            `;
            list.appendChild(card);
        });
        lucide.createIcons();
    },

    async generateDeepExplanation(resIndex) {
        const r = this.session.results[resIndex];
        if (!r) return;
        const q = r.questionObj;

        this.showLoading('Menyemak fakta Buku Teks KSSM...');
        try {
            const prompt = `Analisis soalan Sejarah SPM ini berdasarkan fakta KSSM.\nSoalan: ${q.question}\nA: ${q.options?.A || '-'}\nB: ${q.options?.B || '-'}\nC: ${q.options?.C || '-'}\nD: ${q.options?.D || '-'}\nSkema: ${q.answer}`;
            const schema = {
                type: "OBJECT",
                properties: {
                    whyCorrect: { type: "STRING" },
                    whyOthersWrong: { type: "STRING" },
                    tips: { type: "STRING" },
                    keyFact: { type: "STRING" }
                },
                required: ["whyCorrect", "whyOthersWrong", "tips", "keyFact"]
            };

            const analysis = await this.callGeminiJSON(prompt, schema);
            r.feedback = analysis.whyCorrect;
            r.whyOthersWrong = analysis.whyOthersWrong;
            r.tips = analysis.tips;
            r.keyFact = analysis.keyFact;

            this.saveResultsToStorage();

            const qInBank = this.questions.find(item => item.id === q.id);
            if (qInBank) {
                qInBank.explanation = analysis.whyCorrect;
                qInBank.whyOthersWrong = analysis.whyOthersWrong;
                qInBank.tips = analysis.tips;
                qInBank.keyFact = analysis.keyFact;
                this.saveQuestionsToStorage();
            }

            this.filterResults(this.session.filter, false);
            this.showToast('Analisis AI disimpan ke storan lokal!', 'success');
        } catch (err) {
            console.error(err);
            this.showToast('Gagal menjana analisis AI.', 'error');
        } finally {
            this.hideLoading();
        }
    },

    // --- ULANG SEMULA ---
    retryAll() {
        this.startQuizWithQuestions([...this.session.activeQuestions]);
    },

    retryWrong() {
        const wrongQs = this.session.results.filter(r => !r.isCorrect).map(r => r.questionObj);
        if (wrongQs.length === 0) return;
        for (let i = wrongQs.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [wrongQs[i], wrongQs[j]] = [wrongQs[j], wrongQs[i]];
        }
        this.startQuizWithQuestions(wrongQs);
    },

    escapeHtml(str) {
        return String(str || '').replace(/[&<>"']/g, m => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[m]);
    }
};

window.addEventListener('DOMContentLoaded', () => app.init());
