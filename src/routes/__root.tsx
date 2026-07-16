import {
  Outlet,
  Link,
  createRootRoute,
  HeadContent,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import appCss from "../styles.css?url";
import { ThemeProvider } from "../components/theme-provider";
import { RoleProvider } from "../components/role-context";
import { AppHeader } from "../components/app-header";
import { AppSidebar } from "../components/app-sidebar";
import { CommandPaletteProvider } from "../components/command-palette";
import { SidebarProvider, SidebarInset } from "../components/ui/sidebar";
import { TasksProvider } from "../components/tasks/tasks-context";
import { SoldProvider } from "../components/sold/sold-context";
import { TasksShortcuts } from "../components/tasks/tasks-shortcuts";
import { SubscriptionProvider } from "../components/subscription-context";
import { SubscriptionPaywall } from "../components/subscription-paywall";
import { SubscriptionBanner } from "../components/subscription-banner";
import { SubscriptionDebugPanel } from "../components/subscription-debug-panel";
import { WalkthroughProvider } from "../components/walkthrough/walkthrough";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Today — Drive Command" },
      {
        name: "description",
        content:
          "Drive Command is a calm, action-first dealership workspace. See what matters now, take the next best action in seconds.",
      },
      { property: "og:title", content: "Today — Drive Command" },
      {
        property: "og:description",
        content: "AI smart assistant for dealership lead management.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Today — Drive Command" },
      {
        name: "description",
        content: "Your daily command center for leads, appointments, and AI-driven priorities.",
      },
      {
        property: "og:description",
        content: "Your daily command center for leads, appointments, and AI-driven priorities.",
      },
      {
        name: "twitter:description",
        content: "Your daily command center for leads, appointments, and AI-driven priorities.",
      },
      {
        property: "og:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/fd7df36a-413c-40d3-9c8f-84f4ce551f41/id-preview-c3be6ed1--85cfc6d5-731e-4deb-a532-ea9b417d73b2.lovable.app-1778172760861.png",
      },
      {
        name: "twitter:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/fd7df36a-413c-40d3-9c8f-84f4ce551f41/id-preview-c3be6ed1--85cfc6d5-731e-4deb-a532-ea9b417d73b2.lovable.app-1778172760861.png",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Epilogue:wght@400;500;600;700&family=Urbanist:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const standalone = pathname.startsWith("/extension");

  if (standalone) {
    return (
      <ThemeProvider>
        <div className="min-h-dvh bg-background text-foreground">
          <Outlet />
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <RoleProvider>
        <SubscriptionProvider>
          <TasksProvider>
            <SoldProvider>
              <SidebarProvider>
                <CommandPaletteProvider>
                  <WalkthroughProvider>
                    <AppSidebar />
                    <SidebarInset className="min-h-dvh bg-background text-foreground">
                      <SubscriptionBanner />
                      <AppHeader />
                      <SubscriptionPaywall>
                        <Outlet />
                      </SubscriptionPaywall>
                    </SidebarInset>
                    <TasksShortcuts />
                    <SubscriptionDebugPanel />
                  </WalkthroughProvider>
                </CommandPaletteProvider>
              </SidebarProvider>
            </SoldProvider>
          </TasksProvider>
        </SubscriptionProvider>
      </RoleProvider>
    </ThemeProvider>
  );
}
