// Made by Hexo
import { Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { PublicLayout } from "./components/layout/PublicLayout";
import { SessionLayout } from "./components/layout/SessionLayout";
import { ConnectionStatus } from "./components/layout/ConnectionStatus";
import { ProtectedRoute } from "./features/auth/ProtectedRoute";
import { PublicOnlyRoute } from "./features/auth/PublicOnlyRoute";
import { DashboardPage } from "./pages/DashboardPage";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProfilePage } from "./pages/ProfilePage";
import { PublicProfilePage } from "./pages/PublicProfilePage";
import { RegisterPage } from "./pages/RegisterPage";
import { SobreNosPage } from "./pages/SobreNosPage";
import { ProjectsBrowsePage } from "./pages/ProjectsBrowsePage";
import { ProjectDetailPage } from "./pages/ProjectDetailPage";
import { ProjectCreatePage } from "./pages/ProjectCreatePage";
import { ProposalsPage } from "./pages/ProposalsPage";
import { ContractsListPage } from "./pages/ContractsListPage";
import { ContractDetailPage } from "./pages/ContractDetailPage";
import { MessagesInboxPage } from "./pages/MessagesInboxPage";
import { MessageThreadPage } from "./pages/MessageThreadPage";
import { WalletPage } from "./pages/WalletPage";
import { ReviewsPage } from "./pages/ReviewsPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { PixPage } from "./pages/PixPage";
import { NubankSimulationPage } from "./components/nubank/NubankSimulationPage";
import { AdminPage } from "./pages/AdminPage";

export function App() {
  return (
    <>
      <ConnectionStatus />
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/recuperar-senha" element={<ForgotPasswordPage />} />
        <Route path="/redefinir-senha" element={<ResetPasswordPage />} />

        <Route element={<PublicOnlyRoute />}>
          <Route path="/entrar" element={<LoginPage />} />
          <Route path="/cadastrar" element={<RegisterPage />} />
        </Route>

        <Route element={<PublicLayout />}>
          <Route path="/sobre-nos" element={<SobreNosPage />} />
          <Route path="/perfil/:id" element={<PublicProfilePage />} />
        </Route>

        <Route element={<SessionLayout />}>
          <Route path="/projetos" element={<ProjectsBrowsePage />} />
          <Route path="/projetos/:id" element={<ProjectDetailPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/painel" element={<DashboardPage />} />
            <Route path="/notificacoes" element={<NotificationsPage />} />
            <Route path="/perfil" element={<ProfilePage />} />
            <Route path="/projetos/novo" element={<ProjectCreatePage />} />
            <Route path="/propostas" element={<ProposalsPage />} />
            <Route path="/contratos" element={<ContractsListPage />} />
            <Route path="/contratos/:id" element={<ContractDetailPage />} />
            <Route path="/mensagens" element={<MessagesInboxPage />} />
            <Route path="/mensagens/:id" element={<MessageThreadPage />} />
            <Route path="/carteira" element={<WalletPage />} />
            <Route path="/pix" element={<PixPage />} />
            <Route path="/nubank" element={<NubankSimulationPage />} />
            <Route path="/avaliacoes" element={<ReviewsPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
