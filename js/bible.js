/**
 * SAVED BY GRACE CHURCH - HOLY BIBLE READER
 * Powered by the Free Use Bible API (https://bible.helloao.org)
 * Supports full 66-book reading, multiple translations (KJV, BSB, WEB, Cebuano,
 * Tagalog, plus 1,000+ languages on demand), chapter audio, quick reference jump,
 * text scaling, verse selection & copying.
 */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const API_BASE = 'https://bible.helloao.org';
  const STATE_KEY = 'sgc_bible_state';
  const SCALE_KEY = 'sgc_bible_scale';
  const EXTRA_TRANS_KEY = 'sgc_bible_extra_trans';

  const modal = document.getElementById('bibleModal');
  if (!modal) return;

  const closeBtn = document.getElementById('bibleModalClose');
  const titleEl = document.getElementById('bibleModalTitle');
  const badgeEl = document.getElementById('bibleTransBadge');
  const transSelect = document.getElementById('bibleTranslation');
  const bookSelect = document.getElementById('bibleBook');
  const chapterSelect = document.getElementById('bibleChapter');
  const jumpForm = document.getElementById('bibleJumpForm');
  const jumpInput = document.getElementById('bibleJumpInput');
  const prevBtn = document.getElementById('biblePrevBtn');
  const nextBtn = document.getElementById('bibleNextBtn');
  const footPrevBtn = document.getElementById('bibleFootPrevBtn');
  const footNextBtn = document.getElementById('bibleFootNextBtn');
  const footPrevLabel = document.getElementById('bibleFootPrevLabel');
  const footNextLabel = document.getElementById('bibleFootNextLabel');
  const audioToggle = document.getElementById('bibleAudioToggle');
  const audioBar = document.getElementById('bibleAudioBar');
  const audioNarrator = document.getElementById('bibleAudioNarrator');
  const audioPlayer = document.getElementById('bibleAudioPlayer');
  const copyChapterBtn = document.getElementById('bibleCopyChapterBtn');
  const smallerBtn = document.getElementById('bibleSmaller');
  const largerBtn = document.getElementById('bibleLarger');
  const sizeVal = document.getElementById('bibleSizeVal');
  const verseBar = document.getElementById('bibleVerseBar');
  const selectedRefEl = document.getElementById('bibleSelectedRef');
  const copyVerseBtn = document.getElementById('bibleCopyVerseBtn');
  const clearVerseBtn = document.getElementById('bibleClearVerseBtn');
  const bodyEl = document.getElementById('bibleBody');

  const CURATED_TRANSLATIONS = [
    { id: 'eng_kjv', short: 'KJV', label: 'English — King James Version (KJV)' },
    { id: 'BSB', short: 'BSB', label: 'English — Berean Standard Bible (BSB)' },
    { id: 'ENGWEBP', short: 'WEB', label: 'English — World English Bible (WEB)' },
    { id: 'eng_asv', short: 'ASV', label: 'English — American Standard Version (1901)' },
    { id: 'eng_net', short: 'NET', label: 'English — NET Bible' },
    { id: 'ceb_ocb', short: 'OCB', label: 'Cebuano — Ang Pulong sa Dios (OCB)' },
    { id: 'ceb_ulb', short: 'CEB', label: 'Cebuano — Cebuano Bible (ULB)' },
    { id: 'tgl_bib', short: 'ASD', label: 'Tagalog — Ang Salita ng Dios (ASD)' },
    { id: 'tgl_wp', short: 'ADB', label: 'Tagalog — Ang Dating Biblia (1905)' }
  ];

  const BOOK_ALIASES = {
    gen: 'GEN', genesis: 'GEN', ge: 'GEN',
    ex: 'EXO', exo: 'EXO', exod: 'EXO', exodus: 'EXO',
    lev: 'LEV', leviticus: 'LEV',
    num: 'NUM', numbers: 'NUM',
    deut: 'DEU', deu: 'DEU', deuteronomy: 'DEU', dt: 'DEU',
    josh: 'JOS', jos: 'JOS', joshua: 'JOS',
    judg: 'JDG', jdg: 'JDG', judges: 'JDG',
    ruth: 'RUT', rut: 'RUT',
    '1sam': '1SA', '1sa': '1SA', '1samuel': '1SA',
    '2sam': '2SA', '2sa': '2SA', '2samuel': '2SA',
    '1kgs': '1KI', '1ki': '1KI', '1kings': '1KI',
    '2kgs': '2KI', '2ki': '2KI', '2kings': '2KI',
    '1chr': '1CH', '1ch': '1CH', '1chronicles': '1CH',
    '2chr': '2CH', '2ch': '2CH', '2chronicles': '2CH',
    ezra: 'EZR', ezr: 'EZR',
    neh: 'NEH', nehemiah: 'NEH',
    esth: 'EST', est: 'EST', esther: 'EST',
    job: 'JOB',
    ps: 'PSA', psa: 'PSA', psalm: 'PSA', psalms: 'PSA',
    prov: 'PRO', pro: 'PRO', proverbs: 'PRO', pr: 'PRO',
    eccl: 'ECC', ecc: 'ECC', ecclesiastes: 'ECC',
    song: 'SNG', sng: 'SNG', sos: 'SNG', songofsolomon: 'SNG',
    isa: 'ISA', isaiah: 'ISA',
    jer: 'JER', jeremiah: 'JER',
    lam: 'LAM', lamentations: 'LAM',
    ezek: 'EZK', ezk: 'EZK', ezekiel: 'EZK',
    dan: 'DAN', daniel: 'DAN',
    hos: 'HOS', hosea: 'HOS',
    joel: 'JOL', jol: 'JOL',
    amos: 'AMO', amo: 'AMO',
    obad: 'OBA', oba: 'OBA', obadiah: 'OBA',
    jonah: 'JON', jon: 'JON',
    mic: 'MIC', micah: 'MIC',
    nah: 'NAM', nam: 'NAM', nahum: 'NAM',
    hab: 'HAB', habakkuk: 'HAB',
    zeph: 'ZEP', zep: 'ZEP', zephaniah: 'ZEP',
    hag: 'HAG', haggai: 'HAG',
    zech: 'ZEC', zec: 'ZEC', zechariah: 'ZEC',
    mal: 'MAL', malachi: 'MAL',
    matt: 'MAT', mat: 'MAT', matthew: 'MAT', mt: 'MAT',
    mark: 'MRK', mrk: 'MRK', mk: 'MRK',
    luke: 'LUK', luk: 'LUK', lk: 'LUK',
    john: 'JHN', jhn: 'JHN', jn: 'JHN',
    acts: 'ACT', act: 'ACT',
    rom: 'ROM', romans: 'ROM',
    '1cor': '1CO', '1co': '1CO', '1corinthians': '1CO',
    '2cor': '2CO', '2co': '2CO', '2corinthians': '2CO',
    gal: 'GAL', galatians: 'GAL',
    eph: 'EPH', ephesians: 'EPH',
    phil: 'PHP', php: 'PHP', philippians: 'PHP',
    col: 'COL', colossians: 'COL',
    '1thess': '1TH', '1thes': '1TH', '1th': '1TH', '1thessalonians': '1TH',
    '2thess': '2TH', '2thes': '2TH', '2th': '2TH', '2thessalonians': '2TH',
    '1tim': '1TI', '1ti': '1TI', '1timothy': '1TI',
    '2tim': '2TI', '2ti': '2TI', '2timothy': '2TI',
    titus: 'TIT', tit: 'TIT',
    philem: 'PHM', phm: 'PHM', philemon: 'PHM',
    heb: 'HEB', hebrews: 'HEB',
    jas: 'JAS', jam: 'JAS', james: 'JAS',
    '1pet': '1PE', '1pe': '1PE', '1peter': '1PE',
    '2pet': '2PE', '2pe': '2PE', '2peter': '2PE',
    '1jn': '1JN', '1john': '1JN', '1jo': '1JN',
    '2jn': '2JN', '2john': '2JN', '2jo': '2JN',
    '3jn': '3JN', '3john': '3JN', '3jo': '3JN',
    jude: 'JUD', jud: 'JUD',
    rev: 'REV', revelation: 'REV'
  };

  const SIZE_STEPS = [0.85, 0.92, 1, 1.12, 1.25, 1.4, 1.6, 1.8];

  const booksCache = new Map();
  const chapterCache = new Map();
  let allTranslationsLoaded = false;

  let state = {
    translation: 'eng_kjv',
    book: 'GEN',
    chapter: 1
  };
  let lastValidTranslation = 'eng_kjv';
  let currentChapterData = null;
  let currentAudioLinks = null;
  let selectedVerseNum = null;
  let sizeIndex = 2;
  let activeRequestId = 0;

  const esc = (str) => String(str).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  const toast = (message, type = 'info') => {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    const icon = type === 'success'
      ? 'fa-solid fa-circle-check'
      : type === 'error'
        ? 'fa-solid fa-circle-exclamation'
        : 'fa-solid fa-circle-info';
    el.innerHTML = `<i class="${icon}"></i><span>${esc(message)}</span>`;
    container.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 350);
    }, 3500);
  };

  const copyText = async (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  };

  const readSavedState = () => {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.translation && parsed.book && parsed.chapter) {
          state = {
            translation: String(parsed.translation),
            book: String(parsed.book),
            chapter: Math.max(1, parseInt(parsed.chapter, 10) || 1)
          };
          lastValidTranslation = state.translation;
        }
      }
    } catch (e) { }
  };

  const saveState = () => {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (e) { }
  };

  const applyScale = () => {
    const scale = SIZE_STEPS[sizeIndex];
    bodyEl.style.setProperty('--bible-scale', scale);
    if (sizeVal) sizeVal.textContent = `${Math.round(scale * 100)}%`;
    if (smallerBtn) smallerBtn.disabled = sizeIndex === 0;
    if (largerBtn) largerBtn.disabled = sizeIndex === SIZE_STEPS.length - 1;
    try {
      localStorage.setItem(SCALE_KEY, String(scale));
    } catch (e) { }
  };

  const initScale = () => {
    try {
      const saved = parseFloat(localStorage.getItem(SCALE_KEY));
      const idx = SIZE_STEPS.indexOf(saved);
      if (idx !== -1) sizeIndex = idx;
    } catch (e) { }
    applyScale();
  };

  const populateCuratedTranslations = () => {
    const frag = document.createDocumentFragment();
    const curatedGroup = document.createElement('optgroup');
    curatedGroup.label = 'Popular & Church Translations';

    CURATED_TRANSLATIONS.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.label;
      opt.dataset.short = t.short;
      curatedGroup.appendChild(opt);
    });
    frag.appendChild(curatedGroup);

    try {
      const extraRaw = localStorage.getItem(EXTRA_TRANS_KEY);
      if (extraRaw) {
        const extra = JSON.parse(extraRaw);
        if (extra && extra.id && !CURATED_TRANSLATIONS.some((t) => t.id === extra.id)) {
          const extraGroup = document.createElement('optgroup');
          extraGroup.label = 'Saved Translation';
          const opt = document.createElement('option');
          opt.value = extra.id;
          opt.textContent = extra.label || extra.id;
          opt.dataset.short = extra.short || extra.id;
          extraGroup.appendChild(opt);
          frag.appendChild(extraGroup);
        }
      }
    } catch (e) { }

    const moreOpt = document.createElement('option');
    moreOpt.value = '__load_all__';
    moreOpt.textContent = '+ Browse All 1,000+ Languages & Translations...';
    frag.appendChild(moreOpt);

    transSelect.innerHTML = '';
    transSelect.appendChild(frag);
    if (Array.from(transSelect.options).some((o) => o.value === state.translation)) {
      transSelect.value = state.translation;
    } else {
      state.translation = 'eng_kjv';
      transSelect.value = 'eng_kjv';
    }
  };

  const loadAllTranslations = async () => {
    const prevValue = lastValidTranslation;
    transSelect.disabled = true;
    const loadingOpt = transSelect.querySelector('option[value="__load_all__"]');
    if (loadingOpt) loadingOpt.textContent = 'Loading all translations...';

    try {
      const res = await fetch(`${API_BASE}/api/available_translations.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const translations = Array.isArray(data.translations) ? data.translations : [];

      const byLang = new Map();
      translations.forEach((t) => {
        const lang = t.languageEnglishName || t.languageName || t.language || 'Other';
        if (!byLang.has(lang)) byLang.set(lang, []);
        byLang.get(lang).push(t);
      });

      const sortedLangs = Array.from(byLang.keys()).sort((a, b) => {
        const priority = ['English', 'Cebuano', 'Filipino'];
        const ia = priority.indexOf(a);
        const ib = priority.indexOf(b);
        if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
        return a.localeCompare(b);
      });

      const frag = document.createDocumentFragment();
      sortedLangs.forEach((lang) => {
        const group = document.createElement('optgroup');
        group.label = lang;
        byLang.get(lang)
          .sort((a, b) => (a.englishName || a.name).localeCompare(b.englishName || b.name))
          .forEach((t) => {
            const opt = document.createElement('option');
            opt.value = t.id;
            const name = t.englishName || t.name || t.id;
            const short = t.shortName ? ` (${t.shortName})` : '';
            opt.textContent = `${name}${short}`;
            opt.dataset.short = t.shortName || t.id;
            group.appendChild(opt);
          });
        frag.appendChild(group);
      });

      transSelect.innerHTML = '';
      transSelect.appendChild(frag);
      transSelect.value = prevValue;
      allTranslationsLoaded = true;
      toast(`Loaded ${translations.length} Bible translations.`, 'success');
    } catch (err) {
      if (loadingOpt) loadingOpt.textContent = '+ Browse All 1,000+ Languages & Translations...';
      transSelect.value = prevValue;
      toast('Could not load the full translations directory. Please try again.', 'error');
    } finally {
      transSelect.disabled = false;
    }
  };

  const fetchBooks = async (translationId) => {
    if (booksCache.has(translationId)) return booksCache.get(translationId);
    const res = await fetch(`${API_BASE}/api/${encodeURIComponent(translationId)}/books.json`);
    if (!res.ok) throw new Error(`Books HTTP ${res.status}`);
    const data = await res.json();
    booksCache.set(translationId, data);
    return data;
  };

  const populateBooks = (booksData) => {
    const books = Array.isArray(booksData.books) ? booksData.books : [];
    const ot = books.filter((b) => b.order <= 39);
    const nt = books.filter((b) => b.order >= 40);

    const frag = document.createDocumentFragment();
    const appendGroup = (label, list) => {
      if (!list.length) return;
      const group = document.createElement('optgroup');
      group.label = label;
      list.forEach((b) => {
        const opt = document.createElement('option');
        opt.value = b.id;
        opt.textContent = b.commonName || b.name;
        group.appendChild(opt);
      });
      frag.appendChild(group);
    };

    if (ot.length && nt.length) {
      appendGroup('Old Testament', ot);
      appendGroup('New Testament', nt);
    } else {
      books.forEach((b) => {
        const opt = document.createElement('option');
        opt.value = b.id;
        opt.textContent = b.commonName || b.name;
        frag.appendChild(opt);
      });
    }

    bookSelect.innerHTML = '';
    bookSelect.appendChild(frag);

    const matchedBook = books.find((b) => b.id === state.book) || books[0];
    if (matchedBook) {
      state.book = matchedBook.id;
      bookSelect.value = matchedBook.id;
      populateChapters(matchedBook);
    }
  };

  const populateChapters = (bookObj) => {
    const total = Math.max(1, Number(bookObj.numberOfChapters) || 1);
    const frag = document.createDocumentFragment();
    for (let i = 1; i <= total; i++) {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = `Ch. ${i}`;
      frag.appendChild(opt);
    }
    chapterSelect.innerHTML = '';
    chapterSelect.appendChild(frag);
    if (state.chapter > total) state.chapter = 1;
    chapterSelect.value = String(state.chapter);
  };

  const stopAudio = () => {
    if (!audioPlayer) return;
    audioPlayer.pause();
    audioPlayer.removeAttribute('src');
    audioPlayer.load();
  };

  const updateAudioUI = (audioLinks) => {
    currentAudioLinks = audioLinks && typeof audioLinks === 'object' ? audioLinks : null;
    const entries = currentAudioLinks ? Object.entries(currentAudioLinks) : [];

    if (!entries.length) {
      audioToggle.style.display = 'none';
      audioToggle.classList.remove('active');
      audioToggle.setAttribute('aria-expanded', 'false');
      audioBar.style.display = 'none';
      stopAudio();
      return;
    }

    audioToggle.style.display = 'inline-flex';
    audioNarrator.innerHTML = '';
    entries.forEach(([key, url]) => {
      const opt = document.createElement('option');
      opt.value = url;
      opt.textContent = key.charAt(0).toUpperCase() + key.slice(1);
      audioNarrator.appendChild(opt);
    });
    audioNarrator.style.display = entries.length > 1 ? 'inline-block' : 'none';

    if (audioBar.style.display !== 'none') {
      const wasPlaying = !audioPlayer.paused;
      audioPlayer.src = entries[0][1];
      if (wasPlaying) audioPlayer.play().catch(() => { });
    } else {
      stopAudio();
    }
  };

  const clearSelectedVerse = () => {
    selectedVerseNum = null;
    verseBar.style.display = 'none';
    bodyEl.querySelectorAll('.bible-verse.selected').forEach((el) => el.classList.remove('selected'));
  };

  const renderSegmentList = (segments, notesMap) => {
    let html = '';
    segments.forEach((seg) => {
      if (typeof seg === 'string') {
        html += `${esc(seg)} `;
      } else if (seg && typeof seg === 'object') {
        if (seg.lineBreak) {
          html += '<br>';
        } else if (seg.noteId !== undefined && notesMap.has(seg.noteId)) {
          const noteInfo = notesMap.get(seg.noteId);
          html += `<button type="button" class="bible-note-ref" data-note-id="${esc(seg.noteId)}" title="${esc(noteInfo.text)}">[${noteInfo.index}]</button>`;
        } else if (typeof seg.text === 'string') {
          const classes = [];
          if (seg.wordsOfJesus) classes.push('bible-woj');
          if (seg.descriptive) classes.push('bible-descriptive');
          if (seg.poem) classes.push('bible-poem', `bible-poem-${Math.min(3, Number(seg.poem) || 1)}`);
          const content = esc(seg.text);
          html += classes.length
            ? `<span class="${classes.join(' ')}">${content}</span> `
            : `${content} `;
        }
      }
    });
    return html;
  };

  const renderChapter = (data, targetVerse = null) => {
    currentChapterData = data;
    clearSelectedVerse();

    const bookName = data.book?.commonName || data.book?.name || state.book;
    const bookTitle = data.book?.title || bookName;
    const transName = data.translation?.englishName || data.translation?.name || state.translation;
    const transShort = data.translation?.shortName || state.translation;
    const chapterNum = data.chapter?.number || state.chapter;
    const dir = data.translation?.textDirection === 'rtl' ? 'rtl' : 'ltr';

    titleEl.textContent = `${bookName} ${chapterNum}`;
    badgeEl.textContent = transShort;
    badgeEl.title = transName;
    bodyEl.setAttribute('dir', dir);

    const prevRef = data.previousChapterReference;
    const nextRef = data.nextChapterReference;
    prevBtn.disabled = !prevRef;
    footPrevBtn.disabled = !prevRef;
    nextBtn.disabled = !nextRef;
    footNextBtn.disabled = !nextRef;
    if (footPrevLabel) footPrevLabel.textContent = prevRef ? `${prevRef.book} ${prevRef.chapter}` : 'Start';
    if (footNextLabel) footNextLabel.textContent = nextRef ? `${nextRef.book} ${nextRef.chapter}` : 'End';

    updateAudioUI(data.thisChapterAudioLinks);

    const footnotes = Array.isArray(data.chapter?.footnotes) ? data.chapter.footnotes : [];
    const notesMap = new Map();
    footnotes.forEach((fn, idx) => {
      notesMap.set(fn.noteId, { index: idx + 1, text: fn.text || '' });
    });

    const content = Array.isArray(data.chapter?.content) ? data.chapter.content : [];
    let html = `
      <div class="bible-book-title">${esc(bookTitle)}</div>
      <div class="bible-chapter-subtitle">Chapter ${esc(chapterNum)} &bull; ${esc(transName)}</div>
    `;

    let inParagraph = false;
    const closeParagraph = () => {
      if (inParagraph) {
        html += '</p>';
        inParagraph = false;
      }
    };
    const openParagraph = () => {
      if (!inParagraph) {
        html += '<p class="bible-paragraph">';
        inParagraph = true;
      }
    };

    content.forEach((item) => {
      if (!item || !item.type) return;
      if (item.type === 'heading') {
        closeParagraph();
        const headingText = (item.content || []).map((c) => (typeof c === 'string' ? c : c.text || '')).join(' ');
        if (headingText.trim()) html += `<h4 class="bible-heading">${esc(headingText)}</h4>`;
      } else if (item.type === 'hebrew_subtitle') {
        closeParagraph();
        const subText = (item.content || []).map((c) => (typeof c === 'string' ? c : c.text || '')).join(' ');
        if (subText.trim()) html += `<p class="bible-hebrew-subtitle">${esc(subText)}</p>`;
      } else if (item.type === 'line_break') {
        closeParagraph();
      } else if (item.type === 'verse') {
        openParagraph();
        const inner = renderSegmentList(item.content || [], notesMap).trim();
        html += `<span class="bible-verse" data-verse="${esc(item.number)}"><sup class="bible-vnum">${esc(item.number)}</sup>${inner}</span> `;
      }
    });
    closeParagraph();

    if (footnotes.length) {
      html += '<div class="bible-footnotes"><h4>Study Notes</h4><ol>';
      footnotes.forEach((fn, idx) => {
        const cleanNote = String(fn.text || '').replace(/\|[A-Z0-9 :]+\./g, '.');
        html += `<li id="bibleNote-${esc(fn.noteId)}" value="${idx + 1}">${esc(cleanNote)}</li>`;
      });
      html += '</ol></div>';
    }

    bodyEl.innerHTML = html;

    if (targetVerse) {
      const targetEl = bodyEl.querySelector(`.bible-verse[data-verse="${targetVerse}"]`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetEl.classList.add('flash-highlight');
        setTimeout(() => targetEl.classList.remove('flash-highlight'), 2400);
        return;
      }
    }
    bodyEl.scrollTop = 0;
  };

  const loadChapter = async (translationId, bookId, chapterNum, targetVerse = null) => {
    const reqId = ++activeRequestId;
    state = { translation: translationId, book: bookId, chapter: Number(chapterNum) || 1 };
    saveState();

    bodyEl.innerHTML = `
      <div class="bible-loading">
        <div class="splash-spinner"></div>
        <p>Loading Scripture...</p>
      </div>`;

    try {
      const booksData = await fetchBooks(translationId);
      if (reqId !== activeRequestId) return;
      populateBooks(booksData);

      const key = `${translationId}/${state.book}/${state.chapter}`;
      let chapterData;
      if (chapterCache.has(key)) {
        chapterData = chapterCache.get(key);
      } else {
        const res = await fetch(`${API_BASE}/api/${encodeURIComponent(translationId)}/${encodeURIComponent(state.book)}/${state.chapter}.json`);
        if (!res.ok) throw new Error(`Chapter HTTP ${res.status}`);
        chapterData = await res.json();
        chapterCache.set(key, chapterData);
      }

      if (reqId !== activeRequestId) return;
      lastValidTranslation = translationId;
      renderChapter(chapterData, targetVerse);
    } catch (err) {
      if (reqId !== activeRequestId) return;
      bodyEl.innerHTML = `
        <div class="bible-error">
          <i class="fa-solid fa-circle-exclamation text-gold" style="font-size: 2rem;"></i>
          <p>Unable to load this passage right now. Please check your internet connection and try again.</p>
          <button type="button" class="btn btn-primary btn-sm" id="bibleRetryBtn">
            <i class="fa-solid fa-rotate-right"></i> Retry
          </button>
        </div>`;
      const retryBtn = document.getElementById('bibleRetryBtn');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => loadChapter(state.translation, state.book, state.chapter, targetVerse));
      }
    }
  };

  const getSelectedVerseText = (verseNum) => {
    const vEl = bodyEl.querySelector(`.bible-verse[data-verse="${verseNum}"]`);
    if (!vEl) return '';
    const clone = vEl.cloneNode(true);
    clone.querySelectorAll('.bible-vnum, .bible-note-ref').forEach((n) => n.remove());
    return clone.textContent.replace(/\s+/g, ' ').trim();
  };

  const getFullChapterPlainText = () => {
    if (!currentChapterData) return '';
    const bookName = currentChapterData.book?.commonName || currentChapterData.book?.name || state.book;
    const chNum = currentChapterData.chapter?.number || state.chapter;
    const short = currentChapterData.translation?.shortName || state.translation;
    const lines = [`${bookName} ${chNum} (${short})`, ''];
    bodyEl.querySelectorAll('.bible-verse').forEach((vEl) => {
      const num = vEl.dataset.verse;
      const text = getSelectedVerseText(num);
      if (text) lines.push(`${num} ${text}`);
    });
    lines.push('', '— Saved by Grace Church (bible.helloao.org)');
    return lines.join('\n');
  };

  const parseReferenceJump = (raw) => {
    const cleaned = raw.trim().replace(/\s+/g, ' ');
    if (!cleaned) return null;

    const match = cleaned.match(/^((?:[1-3]\s*)?[a-zA-Z][a-zA-Z\s]*?)\s*(\d+)?(?:\s*[:.]\s*(\d+))?$/);
    if (!match) return null;

    const bookQuery = match[1].trim().toLowerCase().replace(/\s+/g, '');
    const chapter = match[2] ? Math.max(1, parseInt(match[2], 10)) : 1;
    const verse = match[3] ? Math.max(1, parseInt(match[3], 10)) : null;

    const booksData = booksCache.get(state.translation);
    const books = booksData?.books || [];

    let targetBookId = BOOK_ALIASES[bookQuery];
    if (targetBookId && !books.some((b) => b.id === targetBookId)) {
      targetBookId = null;
    }

    if (!targetBookId && books.length) {
      const found = books.find((b) => {
        const names = [b.id, b.name, b.commonName, b.shortName]
          .filter(Boolean)
          .map((n) => n.toLowerCase().replace(/\s+/g, ''));
        return names.includes(bookQuery) || names.some((n) => n.startsWith(bookQuery));
      });
      if (found) targetBookId = found.id;
    }

    if (!targetBookId) return null;
    const bookObj = books.find((b) => b.id === targetBookId);
    const clampedChapter = bookObj ? Math.min(chapter, bookObj.numberOfChapters || chapter) : chapter;
    return { book: targetBookId, chapter: clampedChapter, verse };
  };

  const openBibleModal = () => {
    const navMenu = document.getElementById('navMenu');
    const navToggle = document.getElementById('navToggle');
    if (navMenu && navMenu.classList.contains('open')) {
      navMenu.classList.remove('open');
      if (navToggle) {
        navToggle.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    if (!currentChapterData) {
      loadChapter(state.translation, state.book, state.chapter);
    }
  };

  const closeBibleModal = () => {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    if (audioPlayer && !audioPlayer.paused) {
      audioPlayer.pause();
    }
  };

  /* ---------- Event Wiring ---------- */
  document.querySelectorAll('.open-bible-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openBibleModal();
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeBibleModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeBibleModal();
  });

  transSelect.addEventListener('change', () => {
    const val = transSelect.value;
    if (val === '__load_all__') {
      loadAllTranslations();
      return;
    }
    const selectedOpt = transSelect.options[transSelect.selectedIndex];
    if (allTranslationsLoaded && selectedOpt) {
      try {
        localStorage.setItem(EXTRA_TRANS_KEY, JSON.stringify({
          id: val,
          label: selectedOpt.textContent,
          short: selectedOpt.dataset.short || val
        }));
      } catch (e) { }
    }
    loadChapter(val, state.book, state.chapter);
  });

  bookSelect.addEventListener('change', () => {
    loadChapter(state.translation, bookSelect.value, 1);
  });

  chapterSelect.addEventListener('change', () => {
    loadChapter(state.translation, state.book, Number(chapterSelect.value) || 1);
  });

  if (jumpForm) {
    jumpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const parsed = parseReferenceJump(jumpInput.value);
      if (!parsed) {
        toast('Try a reference like "John 3:16", "Psalm 23", or "Genesis 1".', 'error');
        return;
      }
      jumpInput.blur();
      loadChapter(state.translation, parsed.book, parsed.chapter, parsed.verse);
    });
  }

  const goRef = (ref) => {
    if (!ref) return;
    loadChapter(ref.translationId || state.translation, ref.book, ref.chapter);
  };

  if (prevBtn) prevBtn.addEventListener('click', () => goRef(currentChapterData?.previousChapterReference));
  if (nextBtn) nextBtn.addEventListener('click', () => goRef(currentChapterData?.nextChapterReference));
  if (footPrevBtn) footPrevBtn.addEventListener('click', () => goRef(currentChapterData?.previousChapterReference));
  if (footNextBtn) footNextBtn.addEventListener('click', () => goRef(currentChapterData?.nextChapterReference));

  if (audioToggle) {
    audioToggle.addEventListener('click', () => {
      const opening = audioBar.style.display === 'none';
      audioBar.style.display = opening ? 'flex' : 'none';
      audioToggle.classList.toggle('active', opening);
      audioToggle.setAttribute('aria-expanded', String(opening));
      if (opening && currentAudioLinks) {
        const src = audioNarrator.value || Object.values(currentAudioLinks)[0];
        if (src && audioPlayer.src !== src) audioPlayer.src = src;
      } else {
        audioPlayer.pause();
      }
    });
  }

  if (audioNarrator) {
    audioNarrator.addEventListener('change', () => {
      const wasPlaying = !audioPlayer.paused;
      audioPlayer.src = audioNarrator.value;
      if (wasPlaying) audioPlayer.play().catch(() => { });
    });
  }

  if (smallerBtn) smallerBtn.addEventListener('click', () => { if (sizeIndex > 0) { sizeIndex--; applyScale(); } });
  if (largerBtn) largerBtn.addEventListener('click', () => { if (sizeIndex < SIZE_STEPS.length - 1) { sizeIndex++; applyScale(); } });

  bodyEl.addEventListener('click', (e) => {
    const noteBtn = e.target.closest('.bible-note-ref');
    if (noteBtn) {
      const noteId = noteBtn.dataset.noteId;
      const target = document.getElementById(`bibleNote-${noteId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.style.background = 'rgba(212, 175, 55, 0.25)';
        setTimeout(() => { target.style.background = ''; }, 1800);
      }
      return;
    }

    const vEl = e.target.closest('.bible-verse');
    if (!vEl) return;

    // Don't override if the user is highlighting text manually
    const sel = window.getSelection();
    if (sel && sel.toString().length > 0) return;

    const vNum = vEl.dataset.verse;
    if (selectedVerseNum === vNum) {
      clearSelectedVerse();
      return;
    }

    clearSelectedVerse();
    selectedVerseNum = vNum;
    vEl.classList.add('selected');

    const bookName = currentChapterData?.book?.commonName || currentChapterData?.book?.name || state.book;
    const chNum = currentChapterData?.chapter?.number || state.chapter;
    const short = currentChapterData?.translation?.shortName || state.translation;
    selectedRefEl.textContent = `${bookName} ${chNum}:${vNum} (${short})`;
    verseBar.style.display = 'flex';
  });

  if (copyVerseBtn) {
    copyVerseBtn.addEventListener('click', async () => {
      if (!selectedVerseNum) return;
      const text = getSelectedVerseText(selectedVerseNum);
      if (!text) return;
      const payload = `“${text}” — ${selectedRefEl.textContent}`;
      try {
        await copyText(payload);
        toast('Verse copied to clipboard!', 'success');
      } catch (e) {
        toast('Unable to copy automatically.', 'error');
      }
    });
  }

  if (clearVerseBtn) clearVerseBtn.addEventListener('click', clearSelectedVerse);

  if (copyChapterBtn) {
    copyChapterBtn.addEventListener('click', async () => {
      const text = getFullChapterPlainText();
      if (!text) return;
      try {
        await copyText(text);
        toast('Chapter copied to clipboard!', 'success');
      } catch (e) {
        toast('Unable to copy automatically.', 'error');
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('active')) return;
    if (e.key === 'Escape') {
      closeBibleModal();
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (e.key === 'ArrowLeft') goRef(currentChapterData?.previousChapterReference);
    else if (e.key === 'ArrowRight') goRef(currentChapterData?.nextChapterReference);
  });

  /* ---------- Init ---------- */
  readSavedState();
  initScale();
  populateCuratedTranslations();
});

