/* Dark/light mode for the standalone pages (privacy, terms). Same rules as section 6b of script.js:
   light 6:00 AM-6:00 PM, dark otherwise (visitor's clock); a tap on the button lasts until the next 6 AM / 6 PM. */
(function () {
    var root = document.documentElement, KEY = 'sgc_theme', PKEY = 'sgc_theme_period', btn;

    function stretch() {
        var d = new Date(), m = d.getHours() * 60 + d.getMinutes(), day = m >= 360 && m <= 1080;
        var s = new Date(d.getTime() - 6 * 3600000); // night after 6 PM keeps that evening's date
        return { day: day, id: (day ? 'day:' : 'night:') + s.getFullYear() + '-' + (s.getMonth() + 1) + '-' + s.getDate() };
    }
    function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function write(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } }
    function isDark() { return root.getAttribute('data-theme') === 'dark'; }

    function setDark(dark) {
        if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
        if (!btn) return;
        var label = dark ? 'Switch to light mode' : 'Switch to dark mode';
        btn.firstChild.className = dark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        btn.setAttribute('aria-label', label);
        btn.setAttribute('aria-pressed', String(dark));
        btn.title = label;
    }

    // Runs in <head>, before first paint, so there is no light/dark flash
    var now = stretch(), saved = read(KEY);
    setDark((saved === 'dark' || saved === 'light') && read(PKEY) === now.id ? saved === 'dark' : !now.day);

    document.addEventListener('DOMContentLoaded', function () {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'themeToggle';
        btn.className = 'theme-toggle';
        btn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        document.body.appendChild(btn);
        setDark(isDark());

        btn.addEventListener('click', function () {
            var dark = !isDark();
            setDark(dark);
            write(KEY, dark ? 'dark' : 'light');
            write(PKEY, stretch().id);
        });

        var last = stretch().id; // page left open across 6 AM / 6:01 PM follows the schedule
        setInterval(function () {
            var s = stretch();
            if (s.id === last) return;
            last = s.id;
            write(KEY, null); write(PKEY, null);
            setDark(!s.day);
        }, 15000);
    });
})();