import { Routes } from '@angular/router';

export const publicRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home').then((m) => m.HomeComponent),
    data: { seoKey: 'home' },
  },
  {
    path: 'features',
    loadComponent: () =>
      import('./features-page/features-page').then((m) => m.FeaturesPageComponent),
    data: { seoKey: 'features' },
  },
  // No seoKey on this route or on the other product pages below: each one
  // applies its own SEO, so it can add the FAQPage node built from its
  // "Common questions" band (core/utils/faq-schema.ts). Comments stay outside
  // the route object: tools/build-sitemap.mjs finds a route's folder within
  // 200 characters of its path, and a longer gap costs the page its lastmod.
  {
    path: 'app',
    loadComponent: () => import('./app-page/app-page').then((m) => m.AppPageComponent),
  },
  {
    path: 'aristaeus',
    loadComponent: () => import('./aristaeus/aristaeus').then((m) => m.AristaeusComponent),
  },
  {
    path: 'pricing',
    // No seoKey: PricingComponent applies its own, so it can add the FAQPage
    // node built from the questions band.
    loadComponent: () => import('./pricing/pricing').then((m) => m.PricingComponent),
  },
  {
    path: 'apiariesandbeehives',
    loadComponent: () =>
      import('./apiaries-and-beehives/apiaries-and-beehives').then(
        (m) => m.ApiariesAndBeehivesComponent,
      ),
  },
  {
    path: 'financial',
    loadComponent: () => import('./financial/financial').then((m) => m.FinancialComponent),
  },
  {
    path: 'harvestandfeeding',
    loadComponent: () =>
      import('./harvest-and-feeding/harvest-and-feeding').then(
        (m) => m.HarvestAndFeedingComponent,
      ),
  },
  {
    path: 'inspections',
    loadComponent: () =>
      import('./inspections/inspections').then((m) => m.InspectionsComponent),
  },
  {
    path: 'help',
    // No seoKey: HelpComponent applies its own, in its constructor.
    loadComponent: () => import('./help/help').then((m) => m.HelpComponent),
  },
  {
    // One help article. A slug no article has renders the 404 from inside it.
    path: 'help/:slug',
    loadComponent: () =>
      import('./help-article/help-article').then((m) => m.HelpArticleComponent),
  },
  {
    path: 'about',
    loadComponent: () => import('./about/about').then((m) => m.AboutComponent),
    data: { seoKey: 'about' },
  },
  {
    path: 'contact',
    loadComponent: () => import('./contact/contact').then((m) => m.ContactComponent),
    data: { seoKey: 'contact' },
  },
  // The old marketing link that every "Need a consultation?" CTA carried.
  // Absolute on purpose: served as a 301 the relative form resolves against the
  // request path and sends the visitor to /pages/contact, which does not exist.
  { path: 'pages/contact-us', redirectTo: '/contact' },
  {
    path: 'privacy',
    loadComponent: () => import('./privacy/privacy').then((m) => m.PrivacyComponent),
    data: { seoKey: 'privacy' },
  },
  {
    // Linked from the Play listing's "Delete account URL" field. Changing this
    // path means updating Play Console too, or the listing points at a 404.
    path: 'delete-account',
    loadComponent: () =>
      import('./delete-account/delete-account').then((m) => m.DeleteAccountComponent),
    data: { seoKey: 'deleteAccount' },
  },
  {
    path: 'terms',
    loadComponent: () => import('./terms/terms').then((m) => m.TermsComponent),
    data: { seoKey: 'terms' },
  },
  {
    path: 'blog',
    loadComponent: () => import('./blog/blog').then((m) => m.BlogComponent),
    data: { seoKey: 'blog' },
  },
  {
    // Before `blog/:slug`, or the slug route swallows "category".
    path: 'blog/category/:slug',
    loadComponent: () =>
      import('./blog-category/blog-category').then((m) => m.BlogCategoryComponent),
  },
  {
    path: 'blog/:slug',
    loadComponent: () =>
      import('./blog-article/blog-article').then((m) => m.BlogArticleComponent),
  },
  // Last: anything unmatched renders the 404 inside the public shell. The
  // matching 404 status is set in app.routes.server.ts.
  {
    path: '**',
    loadComponent: () => import('./not-found/not-found').then((m) => m.NotFoundComponent),
  },
];
