import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import Home from "@/pages/Home";
import PlayerLeaderboard from "@/pages/PlayerLeaderboard";
import ClanLeaderboard from "@/pages/ClanLeaderboard";
import PlayerProfile from "@/pages/PlayerProfile";
import ClanProfile from "@/pages/ClanProfile";
import Login from "@/pages/Login";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/leaderboard/players" component={PlayerLeaderboard} />
        <Route path="/leaderboard/clans" component={ClanLeaderboard} />
        <Route path="/player/:id" component={PlayerProfile} />
        <Route path="/clan/:id" component={ClanProfile} />
        <Route path="/login" component={Login} />
        <Route path="/admin" component={Admin} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;