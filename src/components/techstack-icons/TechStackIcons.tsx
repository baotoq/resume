import Amazonwebservice from "react-devicons/amazonwebservices/original-wordmark";
import Facebook from "react-devicons/facebook/original";
import Github from "react-devicons/github/original-wordmark";
import Go from "react-devicons/go/original";
import Grafana from "react-devicons/grafana/original-wordmark";
import Kubernetes from "react-devicons/kubernetes/plain";
import Microsoftsqlserver from "react-devicons/microsoftsqlserver/plain-wordmark";
import Mongodb from "react-devicons/mongodb/original-wordmark";
import Neo4j from "react-devicons/neo4j/original-wordmark";
import ReactIcon from "react-devicons/react/original-wordmark";
import Tailwindcss from "react-devicons/tailwindcss/original";
import Terraform from "react-devicons/terraform/original-wordmark";
import Typescript from "react-devicons/typescript/original";
import Vuejs from "react-devicons/vuejs/original-wordmark";
import { Badge } from "@/components/ui/badge";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { AzureIcon } from "./AzureIcon";
import { ClaudeCodeIcon } from "./ClaudeCodeIcon";
import { CosmosDbIcon } from "./CosmosDbIcon";
import { DapperIcon } from "./DapperIcon";
import { DaprIcon } from "./DaprIcon";
import { DockerIcon } from "./DockerIcon";
import { DotnetIcon } from "./DotnetIcon";
import { EFCoreIcon } from "./EFCoreIcon";
import { ELKIcon } from "./ELKIcon";
import { FluxCDIcon } from "./FluxCDIcon";
import { GraphqlIcon } from "./GraphqlIcon";
import { GrpcIcon } from "./GrpcIcon";
import type { SizedIconProps } from "./icon-props";
import { MySqlIcon } from "./MySqlIcon";
import { OdooIcon } from "./OdooIcon";
import { PostgresqlIcon } from "./PostgresqlIcon";
import { RedisIcon } from "./RedisIcon";
import { TooltipWrapper } from "./TooltipWrapper";

interface TechStackIconsProps {
  stack?: string[];
  className?: string;
}

type IconComponent = React.FunctionComponent<SizedIconProps>;

const REACT_BLUE = "#0380A2";

function ReactCombinedIcon({ size }: SizedIconProps) {
  return <ReactIcon size={size} color={REACT_BLUE} />;
}

const TECH_ICON_MAP: Record<string, IconComponent> = {
  go: Go,
  ".net": DotnetIcon,
  kubernetes: Kubernetes,
  terraform: Terraform,
  docker: DockerIcon,
  grafana: Grafana,
  github: Github,
  aws: Amazonwebservice,
  azure: AzureIcon,
  typescript: Typescript,
  graphql: GraphqlIcon,
  postgresql: PostgresqlIcon,
  mongodb: Mongodb,
  neo4j: Neo4j,
  redis: RedisIcon,
  mysql: MySqlIcon,
  mssql: Microsoftsqlserver,
  react: ReactCombinedIcon,
  vue: Vuejs,
  tailwindcss: Tailwindcss,
  facebook: Facebook,
  dapr: DaprIcon,
  dapper: DapperIcon,
  "ef core": EFCoreIcon,
  "elk stack": ELKIcon,
  fluxcd: FluxCDIcon,
  grpc: GrpcIcon,
  odoo: OdooIcon,
  claude: ClaudeCodeIcon,
  "cosmos db": CosmosDbIcon,
};

const ICON_FIT_SCALE: Record<string, number> = {
  docker: 1.208,
  mongodb: 1.053,
  mssql: 1.235,
};

function normalizeTech(tech: string) {
  return tech.toLowerCase().trim();
}

function TechIcon({ tech }: { tech: string }) {
  const key = normalizeTech(tech);
  const Icon = TECH_ICON_MAP[key];

  if (Icon) {
    return (
      <TooltipWrapper content={tech}>
        {ICON_FIT_SCALE[key] ? (
          <span
            className="flex"
            style={{
              scale: ICON_FIT_SCALE[key],
              marginInline: `${((ICON_FIT_SCALE[key] - 1) * 40) / 2}px`,
            }}
          >
            <Icon size={40} />
          </span>
        ) : (
          <Icon size={40} />
        )}
      </TooltipWrapper>
    );
  }

  return (
    <Badge
      variant="secondary"
      className="transition-transform duration-200 ease-out hover:scale-[1.25] motion-reduce:transition-none motion-reduce:transform-none"
    >
      {tech}
    </Badge>
  );
}

export function TechStackIcons({ stack, className }: TechStackIconsProps) {
  if (!stack?.length) return null;

  return (
    <TooltipProvider delayDuration={50}>
      <div
        data-tech-stack
        className={cn(
          "flex flex-wrap items-center gap-2 justify-start",
          className,
        )}
      >
        {stack.map((tech) => (
          <TechIcon key={tech} tech={tech} />
        ))}
      </div>
    </TooltipProvider>
  );
}
