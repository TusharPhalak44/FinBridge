import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DescriptionIcon from "@mui/icons-material/Description";
import GppGoodIcon from "@mui/icons-material/GppGood";
import HistoryIcon from "@mui/icons-material/History";
import MapIcon from "@mui/icons-material/Map";
import PhoneInTalkIcon from "@mui/icons-material/PhoneInTalk";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Stack,
  Tab,
  Tabs,
  Typography
} from "@mui/material";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../../../shared/components/DataState";
import { isDemoModeEnabled } from "../../../shared/config/runtime";
import { useCustomer, useCustomerDuplicates } from "../hooks/useCustomers";

type DetailTab =
  | "overview"
  | "kyc"
  | "addresses"
  | "employment"
  | "guarantors"
  | "references"
  | "documents"
  | "communications"
  | "recovery"
  | "timeline";

export function CustomerDetailPage() {
  const navigate = useNavigate();
  const { customerId = "" } = useParams();
  const [tab, setTab] = useState<DetailTab>("overview");
  const customerQuery = useCustomer(customerId);
  const duplicateQuery = useCustomerDuplicates(customerId);

  const customer = customerQuery.data;
  const duplicateCount = duplicateQuery.data?.duplicateCount ?? 0;
  const latestRisk = customer?.riskProfiles[0];
  const latestAiSummary = customer?.aiSummaries[0];

  const tabContent = useMemo(() => {
    if (!customer) {
      return null;
    }

    switch (tab) {
      case "overview":
        return (
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard title="Customer Profile">
                <InfoRow label="Customer Code" value={customer.externalCustomerCode ?? "Not assigned"} />
                <InfoRow label="Email" value={customer.email ?? "Not available"} />
                <InfoRow label="Phone" value={customer.phone ?? "Not available"} />
                <InfoRow label="Alternate Phone" value={customer.alternatePhone ?? "Not available"} />
                <InfoRow label="Date of Birth" value={customer.dateOfBirth ?? "Not available"} />
                <InfoRow label="Gender" value={customer.gender ?? "Not available"} />
                <InfoRow label="Branch" value={customer.primaryBranch ?? "Not assigned"} />
                <InfoRow label="Recovery Stage" value={customer.recoveryStage ?? "Not available"} />
              </SectionCard>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionCard title="Risk and AI">
                <InfoRow label="Risk Level" value={latestRisk?.riskLevel ?? "Unknown"} />
                <InfoRow label="Risk Score" value={latestRisk ? `${latestRisk.score}` : "Unknown"} />
                <InfoRow label="Duplicate Risk Score" value={`${customer.duplicateRiskScore}`} />
                <Typography variant="body2" sx={{ mt: 2 }}>
                  {latestAiSummary?.summary ?? "No AI summary available."}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
                  Confidence {latestAiSummary?.confidenceScore ?? 0}%
                </Typography>
              </SectionCard>
            </Grid>
          </Grid>
        );
      case "kyc":
        return (
          <SectionCard title="KYC">
            <InfoRow label="Status" value={customer.kycRecord?.kycStatus ?? "Not available"} />
            <InfoRow label="Document Type" value={customer.kycRecord?.documentType ?? "Not available"} />
            <InfoRow label="Document Number" value={customer.kycRecord?.documentNumber ?? "Not available"} />
            <InfoRow
              label="Verification Score"
              value={customer.kycRecord?.verificationScore?.toString() ?? "Not available"}
            />
            <InfoRow label="Verified By" value={customer.kycRecord?.verifiedBy ?? "Not available"} />
          </SectionCard>
        );
      case "addresses":
        return <SimpleListCard title="Addresses" items={customer.addresses.map((item) => ({
          title: `${item.addressType}${item.isPrimary ? " (Primary)" : ""}`,
          subtitle: `${item.line1}, ${item.city}, ${item.state} ${item.postalCode}`,
          meta: item.country
        }))} />;
      case "employment":
        return <SimpleListCard title="Employment" items={customer.employments.map((item) => ({
          title: item.employerName,
          subtitle: `${item.employmentType}${item.designation ? ` | ${item.designation}` : ""}`,
          meta: item.monthlyIncome ? `Income ${item.monthlyIncome}` : "Income unavailable"
        }))} />;
      case "guarantors":
        return <SimpleListCard title="Guarantors" items={customer.guarantors.map((item) => ({
          title: item.fullName,
          subtitle: `${item.relationType}${item.phone ? ` | ${item.phone}` : ""}`,
          meta: item.email ?? item.addressSummary ?? "No extra details"
        }))} />;
      case "references":
        return <SimpleListCard title="References" items={customer.references.map((item) => ({
          title: item.fullName,
          subtitle: `${item.relationType}${item.phone ? ` | ${item.phone}` : ""}`,
          meta: item.email ?? item.addressSummary ?? "No extra details"
        }))} />;
      case "documents":
        return <SimpleListCard title="Documents" items={customer.documents.map((item) => ({
          title: item.documentType,
          subtitle: item.fileName,
          meta: item.uploadedBy ?? item.createdAt
        }))} icon={<DescriptionIcon color="primary" />} />;
      case "communications":
        return <SimpleListCard title="Communication History" items={customer.communications.map((item) => ({
          title: `${item.communicationType} - ${item.outcome}`,
          subtitle: `${item.channel}${item.agentName ? ` | ${item.agentName}` : ""}`,
          meta: item.notes ?? item.happenedAt
        }))} icon={<PhoneInTalkIcon color="primary" />} />;
      case "recovery":
        return <SimpleListCard title="Recovery History" items={customer.recoveryHistory.map((item) => ({
          title: `${item.actionType} - ${item.outcome}`,
          subtitle: item.amount ? `Amount ${item.amount}` : item.notes ?? "No note",
          meta: item.happenedAt
        }))} icon={<HistoryIcon color="primary" />} />;
      case "timeline":
        return <SimpleListCard title="Timeline" items={customer.timelineEvents.map((item) => ({
          title: item.title,
          subtitle: item.description ?? item.eventType,
          meta: `${item.sourceModule ?? "customer"} | ${item.happenedAt}`
        }))} />;
      default:
        return null;
    }
  }, [customer, latestAiSummary, latestRisk, tab]);

  if (customerQuery.isLoading) {
    return (
      <LoadingState
        title="Loading customer"
        description="FinBridge is loading the latest customer profile, recovery, and communication data."
      />
    );
  }

  if (customerQuery.isError) {
    return (
      <ErrorState
        title="Customer detail is unavailable"
        description="Live customer detail could not be loaded. Please retry after the customer service is available."
        actionLabel="Retry"
        onAction={() => void customerQuery.refetch()}
      />
    );
  }

  if (!customer) {
    return (
      <EmptyState
        title="Customer not found"
        description="FinBridge could not find a customer record for the current selection."
      />
    );
  }

  return (
    <Stack spacing={3}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/customers")} sx={{ alignSelf: "flex-start" }}>
        Back to Customers
      </Button>

      {isDemoModeEnabled ? (
        <Alert severity="info">`DEMO_MODE` is enabled, so the customer detail page is rendering centralized preview data.</Alert>
      ) : null}

      <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
        <CardContent sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", md: "center" }}
              spacing={2}
            >
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 700, color: "primary.main" }}>
                  {customer.fullName}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {customer.externalCustomerCode ?? customer.email ?? customer.phone}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1.25} flexWrap="wrap">
                <Chip icon={<GppGoodIcon />} label={latestRisk?.riskLevel ?? "Unknown Risk"} color={mapRiskColor(latestRisk?.riskLevel)} variant="outlined" />
                <Chip icon={<AutoAwesomeIcon />} label={`AI ${latestAiSummary?.confidenceScore ?? 0}%`} color="secondary" variant="outlined" />
                <Chip icon={<ContentCopyIcon />} label={`${duplicateCount} Duplicate Candidates`} color={duplicateCount > 0 ? "warning" : "success"} variant="outlined" />
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<AutoAwesomeIcon />}
                  onClick={() => navigate(`/ai-assistant?customerId=${customer.id}`)}
                >
                  Open AI Assistant
                </Button>
              </Stack>
            </Stack>

            {duplicateCount > 0 ? (
              <Alert severity="warning">
                Duplicate detection found {duplicateCount} possible matches. Review before merge or reassignment.
              </Alert>
            ) : null}

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 3 }}>
                <StatTile label="Branch" value={customer.primaryBranch ?? "Unassigned"} />
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <StatTile label="Bucket" value={customer.delinquencyBucket ?? "Not set"} />
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <StatTile label="Recovery Stage" value={customer.recoveryStage ?? "Not set"} />
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <StatTile label="KYC" value={customer.kycRecord?.kycStatus ?? "Pending"} />
              </Grid>
            </Grid>
          </Stack>
        </CardContent>
      </Card>

      <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
        <CardContent sx={{ p: 0 }}>
          <Tabs
            value={tab}
            onChange={(_event, value: DetailTab) => setTab(value)}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab value="overview" label="Overview" />
            <Tab value="kyc" label="KYC" />
            <Tab value="addresses" label="Addresses" icon={<MapIcon />} iconPosition="start" />
            <Tab value="employment" label="Employment" icon={<WorkOutlineIcon />} iconPosition="start" />
            <Tab value="guarantors" label="Guarantors" />
            <Tab value="references" label="References" />
            <Tab value="documents" label="Documents" />
            <Tab value="communications" label="Communications" />
            <Tab value="recovery" label="Recovery" />
            <Tab value="timeline" label="Timeline" />
          </Tabs>
        </CardContent>
      </Card>

      {duplicateQuery.isError ? (
        <Alert severity="warning">
          Duplicate detection is currently unavailable. Customer detail remains available, but duplicate analysis could not be loaded.
        </Alert>
      ) : null}

      {tabContent}
    </Stack>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider", height: "100%" }}>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {title}
        </Typography>
        {children}
      </CardContent>
    </Card>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ py: 1 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2">{value}</Typography>
    </Stack>
  );
}

function SimpleListCard({
  title,
  items,
  icon
}: {
  title: string;
  items: Array<{ title: string; subtitle: string; meta: string }>;
  icon?: React.ReactNode;
}) {
  if (items.length === 0) {
    return (
      <SectionCard title={title}>
        <Typography variant="body2" color="text.secondary">
          No records are available in this section.
        </Typography>
      </SectionCard>
    );
  }

  return (
    <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
      <CardContent>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
          {icon}
          <Typography variant="h6">{title}</Typography>
        </Stack>
        <Stack divider={<Divider flexItem />} spacing={0}>
          {items.map((item) => (
            <Box key={`${item.title}-${item.meta}`} sx={{ py: 1.5 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {item.title}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                {item.subtitle}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {item.meta}
              </Typography>
            </Box>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider", height: "100%" }}>
      <CardContent>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="subtitle1" sx={{ mt: 1, fontWeight: 700 }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

function mapRiskColor(riskLevel?: string) {
  switch (riskLevel) {
    case "LOW":
      return "success";
    case "MEDIUM":
      return "info";
    case "HIGH":
      return "warning";
    case "CRITICAL":
      return "error";
    default:
      return "default";
  }
}
