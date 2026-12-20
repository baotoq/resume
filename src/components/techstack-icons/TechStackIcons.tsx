import Amazonwebservice from "react-devicons/amazonwebservices/original-wordmark";
import Facebook from "react-devicons/facebook/original";
import Github from "react-devicons/github/original-wordmark";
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
import { GoIcon } from "./GoIcon";
import { GrafanaIcon } from "./GrafanaIcon";
import { GraphqlIcon } from "./GraphqlIcon";
import { GrpcIcon } from "./GrpcIcon";
import type { SizedIconProps } from "./icon-props";
import { JaegerIcon } from "./JaegerIcon";
import { KubernetesIcon } from "./KubernetesIcon";
import { MySqlIcon } from "./MySqlIcon";
import { OdooIcon } from "./OdooIcon";
import { OpenTelemetryIcon } from "./OpenTelemetryIcon";
import { OpenTracingIcon } from "./OpenTracingIcon";
import { PostgresqlIcon } from "./PostgresqlIcon";
import { PrometheusIcon } from "./PrometheusIcon";
import { RedisIcon } from "./RedisIcon";
import { SplunkIcon } from "./SplunkIcon";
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
  go: GoIcon,
  ".net": DotnetIcon,
  kubernetes: KubernetesIcon,
  terraform: Terraform,
  docker: DockerIcon,
  grafana: GrafanaIcon,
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
  opentelemetry: OpenTelemetryIcon,
  opentracing: OpenTracingIcon,
  jaeger: JaegerIcon,
  prometheus: PrometheusIcon,
  splunk: SplunkIcon,
};

const ICON_FIT_SCALE: Record<string, number> = {
  docker: 1.208,
  mongodb: 1.053,
  mssql: 1.235,
};

function normalizeTech(tech: string) {
  return tech.toLowerCase().trim();
}

const ICON_SIDE_TRIM: Record<string, [number, number]> = {
  react: [4, 4],
  vue: [3, 3],
  mongodb: [1.2, 1],
  kubernetes: [4, 4],
  azure: [3, 3],
  fluxcd: [8.8, 8.8],
  go: [8.5, 8.5],
  "elk stack": [5.3, 5.3],
  dapper: [6, 5.3],
  grpc: [2.3, 1.8],
  mysql: [3, 3],
  "cosmos db": [0.7, 0.7],
  redis: [1.5, 1.5],
  claude: [0, 1.6],
};

function TechIcon({ tech }: { tech: string }) {
  const key = normalizeTech(tech);
  const Icon = TECH_ICON_MAP[key];

  if (Icon) {
    const scale = ICON_FIT_SCALE[key] ?? 1;
    const trim = ICON_SIDE_TRIM[key];
    const grow = ((scale - 1) * 40) / 2;
    return (
      <TooltipWrapper content={tech}>
        {scale !== 1 || trim ? (
          <span
            className="flex"
            style={{
              scale: scale !== 1 ? scale : undefined,
              marginLeft: `${grow - (trim?.[0] ?? 0)}px`,
              marginRight: `${grow - (trim?.[1] ?? 0)}px`,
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
