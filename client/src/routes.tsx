import { type RouteObject, redirect } from 'react-router'
import { AuthLayout, BuilderLayout, DashboardLayout, ViewerLayout } from './components/layouts'
import { FullHeightPageError, PageError } from './components/route-error'
import { loadSession, redirectSignedIn, requireAccount } from './lib/session'
import * as demoLogin from './pages/demo-login'
import * as logout from './pages/logout'
import NotFound from './pages/not-found'
import * as root from './pages/root'

// `handle.step` names the wizard step the header shows instead of the navigation; with `setupOnly` it shows
// only while a new event is being set up (`?setup=true`).
export type RouteHandle = { steps: 'event' | 'document'; step: string; setupOnly?: boolean }

const step = (steps: RouteHandle['steps'], step: string, setupOnly = false): RouteHandle => ({ steps, step, setupOnly })

// A page module exports `Component`, `loader` and `action`, which is what a lazy route loads.
export const routes: RouteObject[] = [
	{
		id: 'root',
		path: '/',
		middleware: [loadSession],
		loader: root.loader,
		Component: root.default,
		HydrateFallback: root.HydrateFallback,
		ErrorBoundary: root.ErrorBoundary,
		children: [
			{ index: true, loader: () => redirect('/events') },
			{
				middleware: [redirectSignedIn],
				Component: AuthLayout,
				children: [
					{ path: 'login', lazy: () => import('./pages/login') },
					{ path: 'signup', lazy: () => import('./pages/signup') },
				],
			},
			{ path: 'login/demo', loader: demoLogin.loader, action: demoLogin.action },
			{ path: 'logout', loader: logout.loader, action: logout.action },
			{
				middleware: [requireAccount],
				children: [
					{
						Component: DashboardLayout,
						children: [
							{
								ErrorBoundary: PageError,
								children: [
									{ path: 'events', lazy: () => import('./pages/events') },
									{
										path: 'events/new',
										lazy: () => import('./pages/event-new'),
										handle: step('event', 'Details'),
									},
									{ path: 'events/:id', lazy: () => import('./pages/event') },
									{
										path: 'events/:id/edit',
										lazy: () => import('./pages/event-edit'),
									},
									{
										path: 'events/:id/documents',
										lazy: () => import('./pages/event-documents'),
										handle: step('event', 'Documents', true),
									},
									{
										path: 'events/:id/share',
										lazy: () => import('./pages/event-share'),
										handle: step('event', 'Share'),
									},
									{
										path: 'documents',
										lazy: () => import('./pages/documents'),
									},
									{
										path: 'documents/new',
										lazy: () => import('./pages/document-new'),
									},
									{
										path: 'documents/:id/signers',
										lazy: () => import('./pages/document-signers'),
										handle: step('document', 'Signers'),
									},
									{
										path: 'templates',
										lazy: () => import('./pages/templates'),
									},
									{ path: 'templates/new', lazy: () => import('./pages/template-new') },
								],
							},
						],
					},
					{
						Component: BuilderLayout,
						children: [
							{
								ErrorBoundary: FullHeightPageError,
								children: [
									{
										path: 'events/:id/fields',
										lazy: () => import('./pages/event-fields'),
										handle: step('event', 'Fields', true),
									},
									{
										path: 'documents/:id/edit',
										lazy: () => import('./pages/document-edit'),
										handle: step('document', 'Fields'),
									},
									{ path: 'templates/:id', lazy: () => import('./pages/template') },
									{ path: 'templates/:id/edit', lazy: () => import('./pages/template-edit') },
								],
							},
						],
					},
					{
						Component: ViewerLayout,
						children: [
							{
								ErrorBoundary: FullHeightPageError,
								children: [
									{ path: 'documents/:id', lazy: () => import('./pages/document') },
									{
										path: 'templates/:id/preview',
										lazy: () => import('./pages/template-preview'),
									},
								],
							},
						],
					},
				],
			},
			{ path: 'join/:slug', lazy: () => import('./pages/join') },
			{ path: 'sign/:slug', lazy: () => import('./pages/sign') },
			{ path: 'sign/:slug/done', lazy: () => import('./pages/sign-done') },
			{ path: '*', Component: NotFound },
		],
	},
]
