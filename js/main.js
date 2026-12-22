/* Here there be monsters. 
Well, specifically, here there be JavaScript.

The pages of this site are entirely self-contained and there is only one piece of information that is persisted (the 'data-theme' setting). This means we can set up the JS in an IIFE.
An IIFE is an "Immediately Invoked Function Expression". Basically, this treats all the different functions as one tidy package. Its limited in some ways, but exactly what we need.

This file gets to do five things:

1. initTheme()           - This handles the light/dark theme toggle and persists the 'data-theme' to localStorage.
2. initBannerCollapse()  - This watches as the user scrolls down the home page and reveals the header as the hero banner scrolls up off the screen.
3. buildNav()            - makes the nav bar out of the NAV_DATA created in nav.js
4. initNavExpand()       - This expands and shrinks the container section of the navbar.
5. initMobileNav()       - this handles the hamburger menu and sidebar drawer, including open, close, overlay visibility and interaction, and "hit the Escape key".
6. buildFooter()         - makes the footer
7. initAccessibility()    - makes the accessibility menu

We load the script at the bottom of the HTML pages so all the content is ready for the JS. We call the functions from a DOMContentListener to make sure it's really really loaded.

MDN IIFE: https://developer.mozilla.org/en-US/docs/Glossary/IIFE

With that, let's write our function(s)!  */

(function () {
    'use strict'; /* this starts our IIFE and it's in strict mode so we don't accidentally create undeclared or global variables */

/* part 1: Light/Dark Theme toggle */
    /* Our first function is the theme manager */
    function initTheme() {
        var btn = document.getElementById('btn-theme'); /* here we retrieve all the information about the theme select button */
        if (!btn) return; /* this is a sanity check to make sure there's a theme button. this should never happen, but..... */
        /* when the page loaded, our inline script to check the preference already set 'data-theme' to something, so we know there'll be something there. This reads it and updates the button text */
        updateThemeButton(document.documentElement.getAttribute('data-theme') || 'light'); /* we tell the button to update and pass it the current theme (or light, as a default)*/

        /* next, we'll add an eventListener for clicking the button */
        btn.addEventListener('click', function() {
            var current = document.documentElement.getAttribute('data-theme'); /*get the data theme */
            var next = current === 'dark' ? 'light' : 'dark'; /* if the current data-theme is dark, set the next theme to light. otherwise set it to dark (essentially a logical lightswitch) */
            document.documentElement.setAttribute('data-theme', next); /* set the data-theme to that next value */
            localStorage.setItem('theme', next); /* set the theme in localStorage to persist it */

            updateThemeButton(next); /* tell the button to update to the next theme */
        });
    }

    /* Our second function is related to the theme manager. it takes whatever theme we give it and sets the button (and it's text, aria metadata, and emoji icon) */
    function updateThemeButton(theme) {
        var btn = document.getElementById('btn-theme'); /* go get the button. we have to do this in every function because of the limitations of scope from the IIFE and strict mode. */
        if (!btn) return; /* sanity check. we'll do this every time, just in case something goes wildly wrong */

        if (theme === 'dark') {
            btn.textContent = '\u2600\uFE0F Light Mode'; /* \u2600\uFE0F is the sun emoji ☀️ */
            btn.setAttribute('aria-label', 'Switch to light mode');
        } else {
            btn.textContent = '\uD83C\uDF19 Dark Mode'; /* \uD83C\uDF19 is the cresent moon emoji 🌙 */
            btn.setAttribute('aria-label', 'Switch to dark mode');
        }
    }

/* part 2: Hero Banner collapse */
    /* we're using intersectionObserver on the banner to check if it is still in the main viewport. If isIntersecting is true, the banner is still on screen. If it's false, it has scolled off the top. (technically, we're looking 3 px below the top of the viewport to avoid a flicker at 0.) */
    function initBannerCollapse() {
        var banner = document.querySelector('.banner'); /* go get the banner element in the page. We use querySelector because the banner is a whole pile of stuff wrapped in a class */
        var header = document.querySelector('.site-header'); /* go get the header element. same reason for querySelector. */
        if (!banner || !header) return; /* sanity check for missing banner or missing header ( || means 'or'). like the theme button, this should never happen, but we're playing it safe */

        var observer = new IntersectionObserver( /* make an intersection observer */
            function (entries) { /* entries is an array, but when we call this we're only targeting the banner, so entries[0] is always the banner */
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        header.classList.remove('header-visible'); /* if the banner is visible, make the header invisible (remove the visibility from it) */
                    } else {
                        header.classList.add('header-visible'); /* if the banner is not visible, make the header visible (add the visibility to it) */
                    }
                });
            },
            {
                threshold: 0, /* this means we are exactly on the edge of the banner */
                rootMargin: '-3px 0px 0px 0px' /* we shrink the area it's checking by 3px at the top, otherwise it would flicker when the banner is at 0, because it's still technically touching the viewport. "i'm not touching YOU, i'm touching your SHIRT!" */
            }
        );

        observer.observe(banner); /* we set it up, now we tell it what to go look at (it's the banner) */

        /* going to add a quick handler so that if the user navigates back to the home page this session, it'll skip the hero banner */
        if (sessionStorage.getItem('t5339-home-visited')) { /* we're using sessionStorage instead of localStorage, because we only want this to happen per-visit */
            window.scrollTo({ top: banner.offsetHeight, behavior: 'instant' }); /* this scrolls instantly so the top of the screen is the banner's height down the page, functionally skipping it */
            header.classList.add('header-visible'); /* because we bypass the intersection, we need to manually set the header to visible */
        } else { /* if there's no value for 't5339-home-visited', it'll act normally and then set the value to 1 */
            sessionStorage.setItem('t5339-home-visited', '1');
        }
    }

/* part 3: building the nav bar */
    /* in the first version of the site, I had the nav menu defined individually on each page.
    This is fine, if you don't have a lot of pages and aren't intending to add more too freequently...
    WELL. After building the 10th html file and realizing that I was updating the nav menu across 9... 10... 11... pages, every time...
    We're going to do it with JavaScript!
    Each page has some metadata on it, and then we have the nav.js that is the source of truth for the nav contents, this is the part that mpupts that together and adds it to the page! */
    function buildNav() {
        var list = document.getElementById('site-nav-list'); /* go get the nav bar placeholder <ul> */
        if (!list) return; /* sanity check to make sure the placeholder is there. It should be, but just in case... */
        if (!window.NAV_DATA) {
            list.innerHTML = '<li><a href="#">Nav unavailable</a></li>'; /* sanity check: if there's no NAV_DATA (something when wrong with nav.js), the menu will tell us */
            return;
        }
        /* We're going to interpret the page variables and set up the relative link handling */
        var pageId = window.NAV_PAGE || ''; /* the page id is the page id, or nothing */
        var depth = window.NAV_DEPTH || 0; /* the depth is the depth, or 0 */
        /* we need to stick "../" in front of the link path depending on how deep in the tree we are
        to do this, we're going to use a for loop to add a "../" for every unit of depth.
        This will make it so if we're linking to, say, index.html and we're on another top-level page (depth 0), the link address is just "index.html"
        but if we're on a story page (depth 1), the link address becomes "../index.html" */
        var base = ''; /* this is our base string to add (it's empty) */
        for (var d = 0; d < depth; d++) { base += '../'; } /* this is a for loop.
            It has four parts:
            var d = 0 : This sets the start value of our loop to 0
            d < depth : It loops the subfunction as long as d is less than depth. So if we're at depth = 0, it never runs. At depth = 1, it runs once.
            d++ : this is the increment for the loop value. the ++ means "increment by 1" instead of typing "d = d + 1"
            { base += '../'; } : This is the subfunction that happens every time the loop occurs. the += is a string function that means "add this value to the end of the string"
             so if base was "apple", base += 'pie' results in "applepie". In this case, base is '', so base += '../' results in "../". If we looped it a second time, it'd be "../../"
            Loops are REALLY useful in most coding projects! */
        /* now that we've set our starting variables, we can get to work building the nav menu */

        /* oh, wait! we have some helper functions to set up. These are special tools we'll use later! */

        function sectionContainsActive(children) { /* this returns true if any of the child entries in a setion is a "link" and matches the current page's id */
            return children.some(function (child) { /* I'm using ".some" here instead of a forEach because I don't need to check the rest of the section once I've hit a match */
                return child.type === 'link' && child.id === pageId;
            });
        }

        function renderItem(item) { /* this turns whatever we feed it into a piece of HTML, depending on what it is. We're going to feed it entries from the NAV_DATA. */
            switch (item.type) { /* switch is one of my ALL-TIME FAVOURITE THINGS. You can build an ENTIRE GAME with switches (if you want). We're using it to detect what sort of thing we're rendering, so we're looking at the "type" parameter from the NAV_DATA entry. Depending on what type it is, we'll have a different CASE to handle it. */

                case 'link': {
                    /* first up, "link". We need to know if the link is for the current page. If so, we'll add active class and aria-current metadata to it. */
                    var isActive = (item.id === pageId); /* is this the current page? true/false */
                    var activeAttr = isActive /* set the "activeAttr" string depending on if this is the active page */
                        ? ' class="active" aria-current="page"' /* if true, these are the active metadata bits */
                        : '' /* if false, it's empty */
                    return '<li><a href="' + base + item.path + '"' + activeAttr + '>' + item.label + '</a></li>\n'; /* this makes the <li> entry based on all the variables we've set. */
                }

                case 'section': {
                    /* next, "section". We need to know if the active page is inside the section. If so, we'll set the is-open class and the aria-expanded metadata. */
                    var sectionId = 'nav-' + item.id + '-list'; /* constuct the nav name */
                    var isOpen = sectionContainsActive(item.children); /* we call the function we wrote earlier to check if the active page is a child of this section */
                    var expanded = isOpen ? 'true' : 'false'; /* if it's open, we'll need a 'true' for the aria-expanded */
                    var openClass = isOpen ? ' is-open' : ''; /* if it's open, we'll need an " is-open" in the class list */

                    /* this next bit is a long concatenation of the stuff we've already defined into the format we need for the section buttons, which goes a bit like this:
                    <button class="nav-expand" aria-expanded="false" aria-controls="nav-SECTIONID-list">
                    ITEM.LABEL <span class="chevron" aria-hidden="true">&#8250;</span>
                    </button>
                    <ul class="nav-children" id="nav-SECTIONID-list" role="list">
                    --Child elements here--
                    </ul>
                    */

                    var html = '<li>\n' /* \n is a special thing that is intepreted as a new line when the output gets rendered as code. This'll help keep the page script readable. It isn't technically needed, but I want to make the code clean if y'all want to read through thee output of all this. */
                        + '  <button class="nav-expand"'
                        + ' aria-expanded="' + expanded +'"'
                        + ' aria-controls="' + sectionId + '">'
                        + item.label
                        + ' <span class="chevron" aria-hidden="true">&#8250;</span>'
                        + '</button>\n'
                        + '  <ul class="nav-children' + openClass + '"'
                        + ' id="' + sectionId + '" role="list">\n';
                        /* that built everything up to the --Child elements here -- */

                        /* now we loop through the children of the section (defined in nav.js) and render those */
                    item.children.forEach(function (child) {
                        html += '     ' + renderItem(child); /* this is a RECURSIVE LOOP! This function calls a new copy of itself from within this loop.
                        We're going to be VERY CAREFUL to stick to the planned structure, otherwise we could wind up in an infinite loop, which is not great. */
                    });
                    /* that populated the child elements, now we'll close the <ul> for the section */

                    html += '  </ul>\n</li>\n';
                    return html;
                }

                case 'external-link':
                    /* this only comes up once, for the unit member link, but if the site expands in the future, we'll build it in here */
                    /* it's similar output to the 'link', but without so much fancy expando-stuff */
                    return '<li><a href="' + item.path + '">' + item.label + '</a></li>\n';

                case 'year-label':
                    /* this one is simple, so it's just the one line: */
                    return '<li class="nav-year-label">' + item.label + '</li>\n';
                
                case 'divider':
                    /* even simpler one */
                    return '<li><div class="nav-divider"></div></li>\n';
                
                default: /* but what about "none of the above"? default is the catch-all in case something gets entered weird in nav.js. for this entry, it returns nothing. */
                    return '';
            }
        }

        /* okay, now that we've got all our variables and the pieces set up to create the html, let's go put it in the page for the nav bar! */
        var navHtml = ''; /* initialize our variable to hold the payload */
        window.NAV_DATA.forEach(function (item) { /* hello forEach! take each item in the NAV_DATA (defined by nav.js) and for each one... */
            navHtml += renderItem(item); /* ...make the HTML and add it to the payload. */
        });
        list.innerHTML = navHtml; /* set the inside of the <ul> placeholder to the html payload we just generated. */
        /* EDUCATION: If you're updating a page like this and you're using any amount of user-submitted information like from a form or something, don't use "innerHTML".
        That's because innerHTML renders the contents as executable code in the page, which could lead to security issues or exploitable vulnerabilities.
        Good news: we're not dealing with any of that. We're working solely from hard-coded metadata in nav.js, so we're okay to use "innerHTML" here. */
    }

/* part 4: Expandibibubble sections */
    /* we declared this part of the HTML a button because it makes the interactions waaaay easier. we can just use button functions instead of having to reinvent them for "text that isn't a button but is supposed to act like one". */
    function initNavExpand() {
        document.querySelectorAll('.nav-expand').forEach(function (btn) { /* forEach is a loop through each nav-expand element on the page. for each one, we're taking the actions defined in the subfunction */
            btn.addEventListener('click', function () { /* add a click listener */
                var isExpanded = btn.getAttribute('aria-expanded') === 'true'; /* if the nav is already expanded (aria-expanded=true), set isExpanded to that (it'll be false otherwise)*/
                btn.setAttribute('aria-expanded', isExpanded ? 'false' : 'true'); /* another logical lightswitch. if isExpanded is true, set the aria to false. if false, set it to true */
                var children = btn.nextElementSibling; /* this gets the immediate next element, which conveniently happens to be our <ul> with the story child nav items in it! */
                if (children) { /* sanity check, is there a child section? this should never fail, but... */
                    children.classList.toggle('is-open', !isExpanded); /* this changes the expanded child list to the opposite of isExpanded. so if the list is open (isExpanded = true) then it will toggle the "is-open" class off (false). It's another way of making a logical light switch! */
                }
            });
        });
        /* In case the user is ON one of the child pages, we want the nav to be expanded automatically. */
        document.querySelectorAll('.nav-children a.active').forEach(function (link) { /* this finds the active page in the navbar, IF it is active and tagged as nav-children, so it should only find the active story page */
            var children = link.closest('.nav-children'); /* closest goes up the tree to the next container, in this case the <ul> that contains the story links */
            var expandBtn = children && children.previousElementSibling; /* previousElementSibling gets the element right before children, so if children is the <ul> the next element up is the .nav-expand! */
            if (children && expandBtn) { /* sanity check: do we have both "children" (the <ul>) and "expandBtn" (the .nav-button)? Again, this shouldn't fail, but... also, "&&" means AND */
                children.classList.add('is-open'); /* add the style class to the <ul> */
                expandBtn.setAttribute('aria-expanded', 'true'); /* add the aria metadata to the button */
            }
        });
    }
/* part 5: All the mobile stuff (hamburger, overlay, escape handling) */
    /* this part is big for accessibility. there are three ways to close the nav drawer: the x button, clicking outside of it (the overlay), and hitting Escape on the keyboard (screen readers). We want the tab navigation to be smooth, so we'll move the focus to the x button when the drawer opens. This way a keyboard user can close it immediately or tab through the entries, with the first tab-press taking them to the top item. When the drawer closes, we move focus back to the hamburger, returning the user to where they were when they opened it. */
    function initMobileNav() {
        /* let's get the parts of the page we need */
        var hamburger = document.getElementById('btn-hamburger'); /* These are the Ids for each of those elements, defined in the HTML */
        var sidebar = document.getElementById('sidebar');
        var closeBtn = document.getElementById('sidebar-close');
        var overlay = document.getElementById('sidebar-overlay');
        if (!sidebar) return; /* sanity check (this should be a recognizable pattern by now!) If there's no sidebar, we bail. (again, should never happen, but... Scout Motto: Be Prepared!) */

        /* let's open that sidebar! */
        function openSidebar() {
            sidebar.classList.add('is-open'); /* well, that was easy! */
            /* wait, what about the overlay? */
            if (overlay) overlay.classList.add('is-active'); /* fun fact: some adblockers and other browser extensions disable things called "overlay", which is a common scripting term in many ad displays (you know, those annoying things that fill up the screen or the bits that prevent you from reading a paywalled article). To avoid this negatively impacting our site, we're going to check if the overlay exists before we try to activate it. basically a fancy sanity check, but this time there's a chance it is needed! */
            document.body.style.overflow = 'hidden'; /* We're going to disable page scrolling while the navbar is active, this way folks don't get a dizzying "why is the background moving?!" when they're interacting with the menu. Don't worry, we'll turn it back on when the navbar closes. */
            sidebar.setAttribute('aria-hidden', 'false'); /* now we set the sidebar's aria stat to "not hidden". we wrote our CSS to look for this (instead of using a class), so the results of this change should happen automatically without any additional scripting! */
            if (closeBtn) closeBtn.focus(); /* another sanity check coupled with an action: if there's a closeBtn (there always should be!), set the focus to it. */
        }

        /* how do we close it? */
        function closeSidebar() {
            sidebar.classList.remove('is-open'); /* that was easy! */
            /* nope, joke doesn't get old (Jo, you've only made it twice)... let's do the rest of the stuff */
            if (overlay) overlay.classList.remove('is-active') /* check for and then deactivate the overlay */
            document.body.style.overflow = ''; /* give back the scroll! */
            sidebar.setAttribute('aria-hidden', 'true'); /* hide the sidebar with ARIA */
            if (hamburger) hamburger.focus(); /* if the hamburger exists, give it focue */
        }

        /* now we set up our interaction handlers for the hamburger, close, overlay, and escape */
        if (hamburger) hamburger.addEventListener('click', openSidebar);
        if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
        if (overlay) overlay.addEventListener('click', closeSidebar);

        document.addEventListener('keydown', function (e) { /* this checks every time a key is pressed */
            if (e.key === 'Escape' && sidebar.classList.contains('is-open')) { /* if the key is "Escape" AND the sidebar is open... */
                closeSidebar();
            }
        });
    }

/* part 6: make the footer */
    /* after building the nav menu JS, I've decided to do the same for the footer, but more simply. This just grabs the footer element and populates it with the contents defined in nav.js.
    That way we only need to update the footer in one place and it updates across the site. */
    function buildFooter() {
        var footer = document.getElementById('site-footer'); /* go get the footer element */
        if (!footer) return; /* sanity check to make sure the placeholder is there. It should be, but just in case... */

        if (!window.FOOTER_DATA) {
            footer.innerHTML = '<div class="footer-inner"><p>Footer unavailable.</p></div>'; /* sanity check: if there's no FOOTER_DATA (something when wrong with nav.js), the text will tell us */
            return;
        }

        /* just like the nav bar, we need to adjust the two relative links (contact and quicklinks) depending on what page this appears on. Fortunately, we can just reuse most of the same handling */
        var depth = window.NAV_DEPTH || 0;
        var base = '';
        for (var d = 0; d < depth; d++) { base += '../'; }

        /* now we'll structure our parsing for the internal vs. external links. Internal links need the base path added, external are left as they are */
        function renderItem(item) { /* This subroutine turns what we feed it into an html string */
            switch (item.type) { /* Hello switch! */

                case 'internal': {
                    var href = (item.path === '#') ? '#' : base + item.path;
                    return '<a href="' + href + '">' + item.label + '</a>\n'; /* here's the internal link string */
                }

                case 'external': {
                    return '<a href="' + item.path + '" target="_blank" rel="noopener noreferrer">' + item.label + '</a>\n'; /* here's the external link string, target and rel make them open in new windows */
                }

                default: /* but what about "none of the above"? default is the catch-all in case something gets entered weird in nav.js. for this entry, it returns nothing. */
                    return '';
            }
        }

        /* using that subfunction, we'll build the <nav> section within the footer */
        var linksHtml = ''; /* initialize the links block */
        window.FOOTER_DATA.links.forEach(function (item) { /* hello forEach! take each link in the FOOTER_DATA (defined by nav.js) and for each one... */
            linksHtml += renderItem(item); /* ...make the HTML and add it to the payload. */
        });
        /* now we put it together into the footer */
        var footerHtml = ''; /* initialize our footer string */
        footer.innerHTML = footerHtml += '   <div class="footer-inner">\n'
            + '    <nav class="footer-links" aria-label="Footer links">\n'
            + linksHtml
            + ' </nav>\n'
            + ' <div class="footer-bottom">\n'
            + '   <span class="footer-copy">' + window.FOOTER_DATA.copyright + '</span>\n'
            + '    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">\n'
            + '      <button class="btn-settings" id="btn-settings" aria-label="Open display settings">'
            +          '\u2699\uFE0F Settings'
            +        '</button>\n'
            + '   <button class="btn-theme" id="btn-theme" aria-label="Switch colour theme">&#127769; Dark Mode</button>\n'
            + ' </div>\n'
            + '</div>\n'; /* this sets the innerHTML of the first entry in the "footer" array (which should be the only footer on the page!) to the HTML for the footer. */
    }


/* OLD PART 6, I BUILT THIS INTO THE buildNav() FUNCTION  part 6: Set the active nav link on each page */
    /* we're going to have the browser check what page is currently active against the list of pages in the navbar and highlight (via CSS and aria) the corresponding nav entry */
    function initActiveNav() {
        /* first, we need to figure out what page we're on */
        var path = window.location.pathname;
        /* then, we get all the navlist items that are links (so, not the section break or the buttons) */
        document.querySelectorAll('.nav-list a, .nav-children a').forEach(function (link) {
            var href = link.getAttribute('href'); /* get the href for each of them (that's the target page address) */
            if (!href || href === '#') return; /* if there's no href or if the href is a placeholder "#", we'll skip it in this loop */
            /* the hrefs in the nav items are all relative, meaning they have that "../" thing in place of a fully qualified address. the page address we grabbed earlier needs the full address. to get that, we're going to ask the browser to create a temporary anchor and then resolve that pathname. */
            var anchor = document.createElement('a'); /* make the anchor */
            anchor.href = href; /* set it to the relative path from the nav item */
            var linkPath = anchor.pathname; /* this resolves to the full path, which we can now compare to the current page's path! */
            /* there's two conditions to check for: 1. an exact match. easy. 2. if /index.html or / is the root. we can us an OR "||" to check both at once */
            if (
                path === linkPath || /* exact match? */
                (linkPath.endsWith('/index.html') && (path === '/' || path.endsWith('/')))
            ) {
                link.classList.add('active'); /* if it matches, make it the active nav element */
            }
        });
    }

/* PART 7: Accessibility Settings! */
/* sticks a dialog at the end of the body with some ranges and saves them to localStorage
Font can scale 1x - 3x in .25 steps (we just multiply this against the root font size in the css)
Contrast has four breakpoints, defined in css. We're taking the original design as base and then increasing the background/text contrast for both light and dark themes a bit per step
(this is why I used variables for the colours!!!)
*/

function initAccessibility() {
   var CONTRAST_LABELS = ['Default', 'Medium', 'High']; /* define our contrast settings as an array, so all we need to do is use the slider value to pull the correct label */

   var savedScale    = parseFloat(localStorage.getItem('fontScale') || '1'); /* get our saved font scale, or if there isn't onw, default to '1' */
   var savedContrast = parseInt(localStorage.getItem('contrast')   || '0', 10); /* get our saved contrast, or if there isn't one, default to '0' (the '10' means base10) */

   applyFontScale(savedScale); /* this sets the scale for the page */
   applyContrast(savedContrast); /* this sets the contrast */

   function applyFontScale(val) {
     document.documentElement.style.setProperty('--font-scale', String(val));
   }

   function applyContrast(val) {
     if (val === 0) {
       document.documentElement.removeAttribute('data-contrast'); /* if the users sets it to 0, remove the override */
     } else {
       document.documentElement.setAttribute('data-contrast', String(val));
     }
   }

/* here's where we create the dialog element. This is the same pattern we've used in a few other places: create the element, then build its metadata and contents */
/* Education! A lot of long tech terms are shortened to their first and last letters and then the number of letters in between. So "localization" becomes "l10n" and "accessibility" becomes "a11y". */
   var dialog = document.createElement('dialog');
   dialog.id = 'a11y-dialog'; /* define the element id */
   dialog.className = 'a11y-dialog'; /* define the element class (so CSS knows what's up) */
   dialog.setAttribute('aria-labelledby', 'a11y-dialog-title'); /* tell aria to read the title to get the label for screen readers */
   dialog.innerHTML = /* define the html build of the element */
     '<div class="a11y-dialog__header">'
     + '<h2 class="a11y-dialog__title" id="a11y-dialog-title">Display Settings</h2>'
     + '<button class="a11y-dialog__close" id="a11y-dialog-close" aria-label="Close display settings">&#x2715;</button>' /* &#x2715; is the ✕ multiplication symbol, we change its label in aria-label */
     + '</div>'
     + '<div class="a11y-dialog__body">'
     + '<div class="a11y-control">'
     +   '<span class="a11y-control__label">'
     +     'Text Size'
     +     '<span class="a11y-control__value" id="font-scale-value">&times;' + savedScale.toFixed(2).replace(/\.?0+$/, '') + '</span>' /* &times; is also the muliplication symbol, but we don't need to relabel it in aria because here we're ACTUALLY using it to indicate a multiplier! */
     +   '</span>'
     +   '<input type="range" id="font-scale-slider" min="1" max="3" step="0.25" value="' + savedScale + '" aria-label="Text size multiplier">' /* this is the slider, we set the current value to the saved scale value we set earlier */
     +   '<span class="a11y-control__hint">Scales all text from &times;1 (default) to &times;3</span>' /* this is an explanation of what this does, so a users on either visual or screen reader has context */
     + '</div>'
     + '<div class="a11y-control">'
     +   '<span class="a11y-control__label">'
     +     'Contrast'
     +     '<span class="a11y-control__value" id="contrast-value">' + CONTRAST_LABELS[savedContrast] + '</span>' /* this displays the text value corresponding to the current contrast value, using that array we set */
     +   '</span>'
     +   '<input type="range" id="contrast-slider" min="0" max="2" step="1" value="' + savedContrast + '" aria-label="Contrast level">' /* the contrast slider. it goes from 0-3, so we can use the value to directly reference that array instead of doing math */
     +   '<span class="a11y-control__hint">Increases the visual difference between text and background colours</span>'
     + '</div>'
     + '</div>';

   document.body.appendChild(dialog); /* now that we've defined the html element, add it to the page! */

/* now that we've added it to the page, the parts of it are "real", so we can reference them */
   var openBtn      = document.getElementById('btn-settings');
   var closeBtn     = document.getElementById('a11y-dialog-close');
   var fontSlider   = document.getElementById('font-scale-slider');
   var fontLabel    = document.getElementById('font-scale-value');
   var contSlider   = document.getElementById('contrast-slider');
   var contLabel    = document.getElementById('contrast-value');

/* now that we can reference the parts, we can build handlers for them */
   if (openBtn) {
     openBtn.addEventListener('click', function () { dialog.showModal(); }); /* when they click on the button, open the dialog */
   }

   if (closeBtn) {
     closeBtn.addEventListener('click', function () { dialog.close(); }); /* when they click the ✕, close the dialog */
   }

   dialog.addEventListener('click', function (e) {
     if (e.target === dialog) { dialog.close(); }
   });


   if (fontSlider) { /* sanity check: if there's a font slider (there should be!) */
     fontSlider.addEventListener('input', function () {
       var val = parseFloat(fontSlider.value);
       applyFontScale(val);
       localStorage.setItem('fontScale', String(val));
       fontLabel.textContent = '\u00d7' + val.toFixed(2).replace(/\.?0+$/, ''); /* this is a pretty common pattern to watch for an update to the slider and then update the label value to the new value */
     });
   }


   if (contSlider) { /* sanity check: if there's a contrast slider (there should be!) */
     contSlider.addEventListener('input', function () {
       var val = parseInt(contSlider.value, 10);
       applyContrast(val);
       localStorage.setItem('contrast', String(val));
       contLabel.textContent = CONTRAST_LABELS[val]; /* see the pattern above, this time for contrast label */
     });
   }
 }


/* I mentioned a "DOMContentLoaded" earlier. This is a test to determine if the page content has loaded. Here it is! */
document.addEventListener('DOMContentLoaded', function () {
    /* when the page is ready, it runs all those functions above so they're active as the user interacts with the page */
    /* Order matters! */
    buildFooter(); /* creates the footer content as well as btn-theme and btn-settings */
    buildNav(); /* creates the nav buttons */
    initTheme(); /* because btn-theme now exists, we attach the listener */
    initAccessibility(); /* because btn-settings now exists, we append the accessibility dialog */
    initBannerCollapse(); /* sets up the collapsing hero banner */
    initNavExpand(); /* now that nav buttons exist, we add the listeners */
    initMobileNav(); /* finally, we set up the mobile nav handling */
    

});
/* That wraps up all our functions, so it is time to close the IIFE wrapper, which tells it to run! */
}) ();