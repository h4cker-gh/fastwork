import {
  Clock,
  DollarSign,
  FileText,
  FolderPlus,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";

export const landingSteps = [
  {
    icon: FolderPlus,
    title: "Publique seu projeto",
    description:
      "Descreva o que você precisa, defina o prazo e informe quanto pretende investir.",
  },
  {
    icon: Users,
    title: "Escolha um freelancer",
    description:
      "Receba propostas, compare perfis e converse com quem combina com o trabalho.",
  },
  {
    icon: ShieldCheck,
    title: "Aprove e libere o pagamento",
    description:
      "O valor fica protegido na plataforma até você confirmar que a entrega está correta.",
  },
];

export const freelancerBenefits = [
  "O valor combinado fica em garantia antes do início do trabalho",
  "Propostas e conversas organizadas em um único painel",
  "Receba assim que a entrega for aprovada pelo cliente",
];

export const landingStats = [
  { value: "10k+", label: "Projetos entregues" },
  { value: "5k+", label: "Freelancers ativos" },
  { value: "98%", label: "Satisfação" },
];

export const landingFeatures = [
  {
    icon: DollarSign,
    title: "Pagamento protegido",
    description: "Seu dinheiro fica em garantia até a entrega ser aprovada.",
  },
  {
    icon: MessageSquare,
    title: "Chat integrado",
    description: "Converse com freelancers ou clientes direto pela plataforma.",
  },
  {
    icon: FileText,
    title: "Propostas claras",
    description: "Compare propostas e escolha o melhor profissional.",
  },
  {
    icon: Clock,
    title: "Prazos definidos",
    description: "Acompanhe o progresso e as entregas no prazo combinado.",
  },
];
