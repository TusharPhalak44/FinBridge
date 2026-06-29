import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  LinearProgress,
  Stack,
  Typography
} from "@mui/material";
import type { ReactNode } from "react";

interface DashboardSectionCardProps {
  title: string;
  subtitle?: string;
  chipLabel?: string;
  chipColor?: "default" | "primary" | "secondary" | "success" | "warning" | "error" | "info";
  children: ReactNode;
  minHeight?: number;
}

export function DashboardSectionCard({
  title,
  subtitle,
  chipLabel,
  chipColor = "default",
  children,
  minHeight
}: DashboardSectionCardProps) {
  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        minHeight,
        border: "1px solid",
        borderColor: "divider",
        backgroundColor: "background.paper"
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
          <Box>
            <Typography variant="h6">{title}</Typography>
            {subtitle ? (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {subtitle}
              </Typography>
            ) : null}
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            {chipLabel ? <Chip label={chipLabel} size="small" color={chipColor} /> : null}
            <IconButton size="small" aria-label={`${title} options`}>
              <MoreHorizIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>
        <Box sx={{ mt: 3 }}>{children}</Box>
      </CardContent>
    </Card>
  );
}

interface ExecutiveKpiCardProps {
  title: string;
  value: string;
  delta: string;
  trend: "up" | "down";
  note: string;
}

export function ExecutiveKpiCard({ title, value, delta, trend, note }: ExecutiveKpiCardProps) {
  const isPositive = trend === "up";
  const TrendIcon = isPositive ? ArrowUpwardIcon : ArrowDownwardIcon;

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        border: "1px solid",
        borderColor: "divider",
        background: "linear-gradient(180deg, #ffffff 0%, #f7f9fb 100%)"
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Typography variant="body2" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="h4" sx={{ mt: 1, fontWeight: 700, color: "primary.main" }}>
          {value}
        </Typography>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.5 }}>
          <Chip
            icon={<TrendIcon />}
            label={delta}
            size="small"
            color={isPositive ? "success" : "warning"}
            variant="outlined"
          />
          <Typography variant="caption" color="text.secondary">
            {note}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}

export interface MetricRowItem {
  label: string;
  value: string;
  helper?: string;
  progress?: number;
  tone?: "default" | "success" | "warning" | "error" | "info";
}

export function MetricRows({ items }: { items: MetricRowItem[] }) {
  return (
    <Stack spacing={2}>
      {items.map((item) => (
        <Box key={item.label}>
          <Stack direction="row" justifyContent="space-between" spacing={2}>
            <Box>
              <Typography variant="body2">{item.label}</Typography>
              {item.helper ? (
                <Typography variant="caption" color="text.secondary">
                  {item.helper}
                </Typography>
              ) : null}
            </Box>
            <Typography variant="subtitle2">{item.value}</Typography>
          </Stack>
          {typeof item.progress === "number" ? (
            <LinearProgress
              variant="determinate"
              value={item.progress}
              color={item.tone === "default" ? "primary" : item.tone}
              sx={{ mt: 1, height: 8, borderRadius: 999 }}
            />
          ) : null}
        </Box>
      ))}
    </Stack>
  );
}

export function SparkBars({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);

  return (
    <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ height: 96 }}>
      {values.map((value, index) => (
        <Box
          key={`${value}-${index}`}
          sx={{
            flex: 1,
            height: `${(value / max) * 100}%`,
            borderRadius: 2,
            background: index === values.length - 1 ? "primary.main" : "rgba(18, 50, 74, 0.18)"
          }}
        />
      ))}
    </Stack>
  );
}

export interface FunnelStage {
  label: string;
  value: string;
  width: string;
  color: string;
}

export function FunnelStages({ stages }: { stages: FunnelStage[] }) {
  return (
    <Stack spacing={1.25}>
      {stages.map((stage) => (
        <Box
          key={stage.label}
          sx={{
            width: stage.width,
            alignSelf: "center",
            borderRadius: 2,
            backgroundColor: stage.color,
            color: "#fff",
            px: 2,
            py: 1.25
          }}
        >
          <Stack direction="row" justifyContent="space-between" spacing={2}>
            <Typography variant="body2">{stage.label}</Typography>
            <Typography variant="subtitle2">{stage.value}</Typography>
          </Stack>
        </Box>
      ))}
    </Stack>
  );
}

export interface RankedItem {
  name: string;
  value: string;
  secondary: string;
}

export function RankedList({ items }: { items: RankedItem[] }) {
  return (
    <Stack spacing={2}>
      {items.map((item, index) => (
        <Stack key={item.name} direction="row" spacing={2} alignItems="center">
          <Avatar sx={{ bgcolor: "primary.main", width: 34, height: 34 }}>{index + 1}</Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2">{item.name}</Typography>
            <Typography variant="caption" color="text.secondary">
              {item.secondary}
            </Typography>
          </Box>
          <Typography variant="subtitle2">{item.value}</Typography>
        </Stack>
      ))}
    </Stack>
  );
}

export interface HeatMapCell {
  label: string;
  value: number;
}

export function HeatMapGrid({ cells }: { cells: HeatMapCell[] }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gap: 1.5
      }}
    >
      {cells.map((cell) => (
        <Box
          key={cell.label}
          sx={{
            borderRadius: 2,
            p: 1.5,
            minHeight: 74,
            backgroundColor: `rgba(31, 122, 140, ${0.12 + cell.value / 100})`,
            border: "1px solid rgba(31, 122, 140, 0.12)"
          }}
        >
          <Typography variant="caption" color="text.secondary">
            {cell.label}
          </Typography>
          <Typography variant="subtitle1" sx={{ mt: 1, fontWeight: 700 }}>
            {cell.value}%
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

export interface FeedItem {
  title: string;
  subtitle: string;
  meta: string;
  severity?: "default" | "warning";
}

export function FeedList({ items }: { items: FeedItem[] }) {
  return (
    <Stack divider={<Divider flexItem />} spacing={0}>
      {items.map((item) => (
        <Stack
          key={`${item.title}-${item.meta}`}
          direction="row"
          spacing={2}
          alignItems="flex-start"
          sx={{ py: 1.5 }}
        >
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: item.severity === "warning" ? "warning.light" : "primary.light",
              color: item.severity === "warning" ? "warning.dark" : "primary.main"
            }}
          >
            {item.severity === "warning" ? <WarningAmberIcon fontSize="small" /> : item.title.charAt(0)}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2">{item.title}</Typography>
            <Typography variant="caption" color="text.secondary">
              {item.subtitle}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            {item.meta}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}
