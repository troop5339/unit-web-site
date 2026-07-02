/*
This holds the sidebar navigation that appears everywhere on the site.
It is what we call a Single Source of Truth (SSOT) in tech.
If a page isn't in here, it's not in the nav.
This should be the only place where nav functionality exists. 

It contains a JavaScript Object that describes the navigation structure and the pages in it.
*/

/* 
Placeholder <ul> - Each page has a div in it where the nav bar will go. This looks like
<ul class="nav-list" id="site-nav-list" role="list"></ul>
Because we're structuring the nav bar in a <ul> (I don't want to rework the style!),
we'll have the javascript look for the id "site-nav-list" and replace the contents with the generated nav structure. 

Each page in the site also has a bit at the bottom where it loads the JavaScript.
In that section, we'll set a pair of variables on each page:
window.NAV_PAGE is the unique identifier of the page. This matches the page's entry in the JSON structure below.
window.NAV_DEPTH is the tree level of the page. 0 means it is a top-level page, 1 means it is one level deep.

For example, the index page is NAV_PAGE = index NAV_DEPTH = 0, while the January '26 campout story page is NAV_PAGE = '2026_jan_camp' NAV_DEPTH = 1

After those variables are set on the page, it loads main.js.
*/

/*
When main.js calls this script, it will create a window-scoped variable of "NAV_DATA" containing the structure.
Then main.js will use the NAV_PAGE and NAV_DEPTH variables and the NAV_DATA structure to create the nav bar and load it into the <ul> placeholder.

Et voila, a nav bar, with the current page set as active and its parent section expanded (as appropriate).
*/

/*
What the heck is an object anyway? There's a LOT of technical stuff in the MDN: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object
But here, all we need to know is that an "object" is a collection of data and metadata that can be interpreted as a "thing"
Here, each thing in the nav bar will be represented by an entry with a few parameters. We'll have five different entry patterns depending on what the thing is.

A nav link will have
{ type: 'link', id: 'PAGE_ID', label: 'Page Label', path: 'FOLDER/PAGE_ID.html' }
type is "what it is"
id is the unique identifier for the page
label is what shows up in the navbar
path is where the target file is located

The link to the Troop internal site is an external link, so it will have
{ type: 'external-link', label: 'Page Label', path: 'https://something.something' }


The next ones don't link to actual pages, so I'm using "NAV_ID" and "NAV_LABEL" to differentiate them from the page links.
An expandable group (calendar, stories, projects) will have 
{ type: 'section', id: 'NAV_ID', label: 'NAV_LABEL', children: [ nav_link_entries_here ] }

A non-interactive section title (the year breaks) will have
{ type: 'year', label: 'NAV_LABEL' }

A divider line is just
{ type: 'divider }
*/

/*
Scouts! Here's how to add a new page:

1. Add an entry to the appropriate section here.
{ type: 'link', id: 'PAGE_ID', label: 'Page Label', path: 'FOLDER/PAGE_ID.html' }

2. In the new page, add this before the main.js script tag:
<script>window.NAV_PAGE = 'PAGE_ID'; window.NAV_DEPTH = 0_or_1;</script>
*/

/* alright, lets do it. */

/* define our variable. using the square and then squiggly brackets tells JS that this is an array of objects */
window.NAV_DATA = [

/* Home Page */
{ type: 'link', id: 'home', label: 'Home', path: 'index.html' },
/* Information */
{ type: 'link', id: 'information', label: 'Information', path: 'information.html' },
/* Calendar */
{ type: 'section', id: 'calendar', label: 'Calendar',
   children: [ /* This is an array of nav pages that are "children" of the calendar section. This is how we control the expandable sections. */
     {
       type:  'link',
       id:    'calendar-overview',
       label: 'Calendar Overview',
       path:  'calendar.html'
     },
     {
       type:  'link',
       id:    'calendar-2026',
       label: '2026',
       path:  'cal/2026.html'
     },
     {
       type:  'link',
       id:    'calendar-2025',
       label: '2025',
       path:  '#'
     }
   ]
 },
/* divider before stories */
{ type: 'divider' },
/* Stories */
{
   type:  'section',
   id:    'stories', /* nav id becomes 'nav-stories-list' */
   label: 'Stories',
   children: [ /* Add stories in to the space between the years */
     {
       type:  'link',
       id:    'stories-all',
       label: 'All Stories',
       path:  'stories.html' /* main stories page */
     },
     { type: 'year-label', label: '2026' }, /* Year marker for 2026 */
     {
       type:  'link',
       id:    'jun-camp-2026',
       label: 'Ape Caves - Jun &rsquo;26',
       path:  'stories/jun-camp-2026.html'
     },
     { type: 'year-label', label: '2025' }, /* Year marker for 2025 */
     {
       type:  'link',
       id:    'something-2025',
       label: 'Something - Dec &rsquo;25',
       path:  '#'
     }
   ]
 },
/* divider before projects */
{ type: 'divider' },
/* Projects */
{
   type:  'section',
   id:    'projects',
   label: 'Projects',
   children: [ /* Add projects into the space between the years */
     {
       type:  'link',
       id:    'projects-all',
       label: 'All Projects',
       path:  'projects.html' /* main projects page */
     },
     { type: 'year-label', label: '2026' }, /* Year marker for 2026 */
     {
       type:  'link',
       id:    'something-2025',
       label: 'Something Cool',
       path:  '#'
     },
     { type: 'year-label', label: '2025' }, /* Year marker for 2025 */
     {
       type:  'link',
       id:    'elem-landscape-2025',
       label: 'School Landscape',
       path:  'projects/elem-landscape-2025.html'
     }
   ]
},
/* divider before internal site link */
{ type: 'divider' },
/* internal site link */
{
       type:  'external-link',
       label: 'Unit Members',
       path:  'https://sites.google.com/view/troop-5339-internal'
     }
];

/* I'm using this structure for the footer as well. Shouldn't need to be updated too frequently, but will keep the whole site consistent. */
/* this one uses squiggly first because it's just one object */
/* each link entry has a type (internal or external, controls if the relative link structure is applied), the UI Label, and the target path */
window.FOOTER_DATA = {
 links: [
   { type: 'internal', label: 'Contact', path: 'contact.html' },
   { type: 'external', label: 'Join', path: 'https://beascout.scouting.org/list/?zip=97123&program%5B0%5D=scoutsBSA&scoutsBSAFilter=GirlsOnly&miles=20&unitID=358452' },
   { type: 'external', label: 'Boys&rsquo; Troop 339', path: '#' },
   { type: 'external', label: 'Cascade Pacific Council', path: 'https://cpcscouting.org/' },
   { type: 'external', label: 'Scouting America', path: 'https://www.scouting.org/' },
   { type: 'internal', label: 'Quick Links', path: 'links.html' }
 ],
 copyright: '&copy; 2026 Jo Richards on behalf of Troop 5339.'
};
