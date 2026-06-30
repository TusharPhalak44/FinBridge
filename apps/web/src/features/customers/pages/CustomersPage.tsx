import DownloadIcon from "@mui/icons-material/Download";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@mui/material";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../../../shared/components/DataState";
import { isDemoModeEnabled } from "../../../shared/config/runtime";
import { useCustomerExport, useCustomers } from "../hooks/useCustomers";

export function CustomersPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [riskLevel, setRiskLevel] = useState("");
  const [delinquencyBucket, setDelinquencyBucket] = useState("");

  const filters = useMemo(
    () => ({
      search: search || undefined,
      status: status || undefined,
      riskLevel: riskLevel || undefined,
      delinquencyBucket: delinquencyBucket || undefined
    }),
    [search, status, riskLevel, delinquencyBucket]
  );

  const customersQuery = useCustomers(filters);
  const runExport = useCustomerExport(filters);
  const [exportFeedback, setExportFeedback] = useState<{
    severity: "success" | "error";
    message: string;
  } | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const customers = customersQuery.data ?? [];

  const handleExport = async () => {
    try {
      setIsExporting(true);
      setExportFeedback(null);
      const result = await runExport();
      setExportFeedback({
        severity: "success",
        message: `Export prepared for ${result.rowCount} customers.`
      });
    } catch {
      setExportFeedback({
        severity: "error",
        message: "Customer export is unavailable right now. Please try again."
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: "primary.main" }}>
            Customer Management
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Unified customer records with KYC, recovery, communication, risk, AI, and duplicate controls.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" startIcon={<UploadFileIcon />}>
            Bulk Import
          </Button>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={() => void handleExport()}
            disabled={isExporting}
          >
            Bulk Export
          </Button>
          <Button variant="contained" startIcon={<PersonAddAlt1Icon />}>
            New Customer
          </Button>
        </Stack>
      </Stack>

      {isDemoModeEnabled ? (
        <Alert severity="info">`DEMO_MODE` is enabled, so customer lists are rendered from centralized preview data.</Alert>
      ) : null}

      {exportFeedback ? <Alert severity={exportFeedback.severity}>{exportFeedback.message}</Alert> : null}

      {customersQuery.isLoading ? (
        <LoadingState
          title="Loading customers"
          description="FinBridge is loading the latest customer records for this tenant."
        />
      ) : null}

      {!customersQuery.isLoading && customersQuery.isError ? (
        <ErrorState
          title="Customer list is unavailable"
          description="Live customer records could not be loaded. Please retry after the customer service is available."
          actionLabel="Retry"
          onAction={() => void customersQuery.refetch()}
        />
      ) : null}

      {!customersQuery.isLoading && !customersQuery.isError ? (
        <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 3 }}>
          <MetricCard label="Total Customers" value={`${customers.length}`} helper="Filtered working set" />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <MetricCard
            label="High Risk"
            value={`${customers.filter((item) => item.riskProfiles[0]?.riskLevel === "HIGH").length}`}
            helper="Needs early intervention"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <MetricCard
            label="Watchlist"
            value={`${customers.filter((item) => item.status === "WATCHLIST").length}`}
            helper="Enhanced monitoring"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <MetricCard
            label="AI Summaries"
            value={`${customers.filter((item) => item.aiSummaries.length > 0).length}`}
            helper="Operationally enriched profiles"
          />
        </Grid>
        </Grid>
      ) : null}

      <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
        <CardContent sx={{ p: 3 }}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <TextField
              label="Search Customer"
              placeholder="Name, email, phone, or customer code"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              fullWidth
            />
            <TextField
              select
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="ACTIVE">Active</MenuItem>
              <MenuItem value="WATCHLIST">Watchlist</MenuItem>
              <MenuItem value="CLOSED">Closed</MenuItem>
            </TextField>
            <TextField
              select
              label="Risk"
              value={riskLevel}
              onChange={(event) => setRiskLevel(event.target.value)}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="LOW">Low</MenuItem>
              <MenuItem value="MEDIUM">Medium</MenuItem>
              <MenuItem value="HIGH">High</MenuItem>
              <MenuItem value="CRITICAL">Critical</MenuItem>
            </TextField>
            <TextField
              select
              label="Bucket"
              value={delinquencyBucket}
              onChange={(event) => setDelinquencyBucket(event.target.value)}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="0-30 DPD">0-30 DPD</MenuItem>
              <MenuItem value="31-60 DPD">31-60 DPD</MenuItem>
              <MenuItem value="61-90 DPD">61-90 DPD</MenuItem>
              <MenuItem value="90+ DPD">90+ DPD</MenuItem>
            </TextField>
          </Stack>
        </CardContent>
      </Card>

      {!customersQuery.isLoading && !customersQuery.isError ? (
        customers.length === 0 ? (
          <EmptyState
            title="No customers found"
            description="No customers match the current filters. Adjust the search or filters to continue."
          />
        ) : (
          <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
            <CardContent sx={{ p: 0 }}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Customer</TableCell>
                      <TableCell>Branch</TableCell>
                      <TableCell>Bucket</TableCell>
                      <TableCell>Risk</TableCell>
                      <TableCell>AI Summary</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {customers.map((customer) => (
                      <TableRow
                        key={customer.id}
                        hover
                        sx={{ cursor: "pointer" }}
                        onClick={() => navigate(`/customers/${customer.id}`)}
                      >
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {customer.fullName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {customer.externalCustomerCode ?? customer.email ?? customer.phone}
                          </Typography>
                        </TableCell>
                        <TableCell>{customer.primaryBranch ?? "Unassigned"}</TableCell>
                        <TableCell>{customer.delinquencyBucket ?? "-"}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={customer.riskProfiles[0]?.riskLevel ?? "Unknown"}
                            color={mapRiskColor(customer.riskProfiles[0]?.riskLevel)}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {customer.aiSummaries[0]?.summary ?? "No AI summary"}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip size="small" label={customer.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        )
      ) : null}
    </Stack>
  );
}

function MetricCard({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider", height: "100%" }}>
      <CardContent>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h4" sx={{ mt: 1, fontWeight: 700, color: "primary.main" }}>
          {value}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {helper}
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
