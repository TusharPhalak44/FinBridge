import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import PsychologyIcon from "@mui/icons-material/Psychology";
import SearchIcon from "@mui/icons-material/Search";
import SmartToyIcon from "@mui/icons-material/SmartToy";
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
  TextField,
  Typography
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "../../../shared/components/DataState";
import { isDemoModeEnabled } from "../../../shared/config/runtime";
import { useAuth } from "../../auth/hooks/useAuth";
import { useCustomers } from "../../customers/hooks/useCustomers";
import type { AiInsight, AiSearchResult, GeneratedMessage } from "../../../shared/types/ai";
import {
  runAiSearch,
  runCallSummary,
  runChatAssistant,
  runSentiment,
  useCustomerAiBundle
} from "../hooks/useAiAssistant";

export function AiAssistantPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    auth: { accessToken }
  } = useAuth();
  const customersQuery = useCustomers({});
  const customerOptions = customersQuery.data ?? [];
  const initialCustomerId = searchParams.get("customerId") ?? customerOptions[0]?.id ?? "";

  const [selectedCustomerId, setSelectedCustomerId] = useState(initialCustomerId);
  const [callSummary, setCallSummary] = useState<AiInsight | null>(null);
  const [callSummaryError, setCallSummaryError] = useState<string | null>(null);
  const [sentiment, setSentiment] = useState<AiInsight | null>(null);
  const [sentimentError, setSentimentError] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<AiSearchResult | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [chatResult, setChatResult] = useState<AiInsight | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState(
    "Customer said the payment may be possible by Friday after salary credit. They asked for a reminder message and wanted to avoid escalation."
  );
  const [sentimentText, setSentimentText] = useState(
    "I will try to pay by Friday, but I need some flexibility and do not want this escalated yet."
  );
  const [searchText, setSearchText] = useState("high risk Mumbai customers");
  const [chatText, setChatText] = useState("summarize this customer");

  useEffect(() => {
    if (!selectedCustomerId && customerOptions[0]?.id) {
      setSelectedCustomerId(customerOptions[0].id);
      return;
    }

    if (selectedCustomerId) {
      setSearchParams({ customerId: selectedCustomerId });
    }
  }, [customerOptions, selectedCustomerId, setSearchParams]);

  const selectedCustomer = useMemo(
    () => customerOptions.find((item) => item.id === selectedCustomerId),
    [customerOptions, selectedCustomerId]
  );

  const customerBundleQuery = useCustomerAiBundle(selectedCustomerId);
  const customerBundle = customerBundleQuery.data;

  if (customersQuery.isLoading) {
    return (
      <LoadingState
        title="Loading AI Assistant"
        description="FinBridge is loading customer context for the AI Assistant."
      />
    );
  }

  if (customersQuery.isError) {
    return (
      <ErrorState
        title="AI Assistant is unavailable"
        description="Customer context could not be loaded, so the AI Assistant cannot be initialized."
        actionLabel="Retry"
        onAction={() => void customersQuery.refetch()}
      />
    );
  }

  if (customerOptions.length === 0) {
    return (
      <EmptyState
        title="No customer context available"
        description="Create or import customer records before using the AI Assistant."
      />
    );
  }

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
            AI Assistant
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Customer-aware intelligence for recovery, communication, search, and operational decision support.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Chip icon={<PsychologyIcon />} label="Explainable AI" color="secondary" variant="outlined" />
          <Button variant="contained" startIcon={<AutoAwesomeIcon />}>
            Start Guided Review
          </Button>
        </Stack>
      </Stack>

      <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
        <CardContent>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ md: "center" }}>
            <TextField
              select
              label="Customer Context"
              value={selectedCustomerId}
              onChange={(event) => setSelectedCustomerId(event.target.value)}
              sx={{ minWidth: 320 }}
            >
              {customerOptions.map((customer) => (
                <MenuItem key={customer.id} value={customer.id}>
                  {customer.fullName}
                </MenuItem>
              ))}
            </TextField>
            {selectedCustomer ? (
              <Stack direction="row" spacing={1} flexWrap="wrap">
                <Chip
                  size="small"
                  label={customerBundle?.context.primaryBranch ?? selectedCustomer.primaryBranch ?? "No Branch"}
                />
                <Chip
                  size="small"
                  label={customerBundle?.context.delinquencyBucket ?? selectedCustomer.delinquencyBucket ?? "No Bucket"}
                />
                <Chip
                  size="small"
                  label={customerBundle?.context.riskLevel ?? selectedCustomer.riskProfiles[0]?.riskLevel ?? "Unknown Risk"}
                />
                <Button size="small" onClick={() => navigate(`/customers/${selectedCustomer.id}`)}>
                  Open Customer
                </Button>
              </Stack>
            ) : null}
          </Stack>
        </CardContent>
      </Card>
      {isDemoModeEnabled ? (
        <Alert severity="info">
          `DEMO_MODE` is enabled, so the AI Assistant is rendering centralized preview data when live services are unavailable.
        </Alert>
      ) : null}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, xl: 4 }}>
          <InsightCard
            title="Summary"
            insight={customerBundle?.insights.summary}
            loading={customerBundleQuery.isLoading}
            error={customerBundleQuery.isError}
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 4 }}>
          <InsightCard
            title="Risk"
            insight={customerBundle?.insights.risk}
            loading={customerBundleQuery.isLoading}
            error={customerBundleQuery.isError}
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 4 }}>
          <InsightCard
            title="Recovery"
            insight={customerBundle?.insights.recovery}
            loading={customerBundleQuery.isLoading}
            error={customerBundleQuery.isError}
          />
        </Grid>

        <Grid size={{ xs: 12, xl: 4 }}>
          <InsightCard
            title="Next Action"
            insight={customerBundle?.insights.nextAction}
            loading={customerBundleQuery.isLoading}
            error={customerBundleQuery.isError}
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 4 }}>
          <MessagePreviewCard
            title="Email"
            message={customerBundle?.messages.email ?? null}
            loading={customerBundleQuery.isLoading}
            error={customerBundleQuery.isError}
            unavailableReason={
              customerBundle && !customerBundle.permissions.canGenerateMessages
                ? "You need AI generation permission to view drafted email content."
                : null
            }
          />
        </Grid>
        <Grid size={{ xs: 12, xl: 4 }}>
          <MessagePreviewCard
            title="WhatsApp"
            message={customerBundle?.messages.whatsapp ?? null}
            loading={customerBundleQuery.isLoading}
            error={customerBundleQuery.isError}
            unavailableReason={
              customerBundle && !customerBundle.permissions.canGenerateMessages
                ? "You need AI generation permission to view drafted WhatsApp content."
                : null
            }
          />
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <TextAnalysisCard
            title="Call Summary"
            buttonLabel="Summarize Call"
            value={transcript}
            onChange={setTranscript}
            onRun={async () => {
              try {
                setCallSummaryError(null);
                const result = await runCallSummary(accessToken, transcript);
                setCallSummary(result);
              } catch {
                setCallSummaryError("Call summary could not be generated.");
                setCallSummary(null);
              }
            }}
            result={callSummary}
            error={callSummaryError}
          />
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <TextAnalysisCard
            title="Sentiment Analysis"
            buttonLabel="Analyze Sentiment"
            value={sentimentText}
            onChange={setSentimentText}
            onRun={async () => {
              try {
                setSentimentError(null);
                const result = await runSentiment(accessToken, sentimentText);
                setSentiment(result);
              } catch {
                setSentimentError("Sentiment analysis could not be generated.");
                setSentiment(null);
              }
            }}
            result={sentiment}
            error={sentimentError}
          />
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <SearchCard
            query={searchText}
            onChange={setSearchText}
            onRun={async () => {
              try {
                setSearchError(null);
                const result = await runAiSearch(accessToken, searchText);
                setSearchResult(result);
              } catch {
                setSearchError("Natural language search is unavailable right now.");
                setSearchResult(null);
              }
            }}
            result={searchResult}
            error={searchError}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <ChatAssistantCard
            query={chatText}
            onChange={setChatText}
            onRun={async () => {
              try {
                setChatError(null);
                const result = await runChatAssistant(accessToken, chatText, selectedCustomerId || undefined);
                setChatResult(result);
              } catch {
                setChatError("Chat Assistant is unavailable right now.");
                setChatResult(null);
              }
            }}
            result={chatResult}
            error={chatError}
          />
        </Grid>
      </Grid>
    </Stack>
  );
}

function InsightCard({
  title,
  insight,
  loading,
  error
}: {
  title: string;
  insight?: AiInsight;
  loading: boolean;
  error: boolean;
}) {
  return (
    <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider", height: "100%" }}>
      <CardContent>
        <Typography variant="h6">{title}</Typography>
        {loading ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Generating insight...
          </Typography>
        ) : error ? (
          <Alert severity="error" sx={{ mt: 2 }}>
            This insight is unavailable right now.
          </Alert>
        ) : insight ? (
          <Stack spacing={2} sx={{ mt: 2 }}>
            <Typography variant="body2">{insight.summary}</Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              <Chip size="small" label={`Confidence ${insight.confidenceScore}%`} color="secondary" variant="outlined" />
              {insight.signals.slice(0, 2).map((signal) => (
                <Chip key={signal} size="small" label={signal} variant="outlined" />
              ))}
            </Stack>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Recommended Actions
              </Typography>
              {insight.recommendedActions.map((action) => (
                <Typography key={action} variant="body2" sx={{ mt: 0.75 }}>
                  - {action}
                </Typography>
              ))}
            </Box>
          </Stack>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Select a customer to generate this insight.
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

function MessagePreviewCard({
  title,
  message,
  loading,
  error,
  unavailableReason
}: {
  title: string;
  message: GeneratedMessage | null;
  loading: boolean;
  error: boolean;
  unavailableReason: string | null;
}) {
  return (
    <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider", height: "100%" }}>
      <CardContent>
        <Typography variant="h6">{title}</Typography>
        {loading ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Drafting message from shared customer context...
          </Typography>
        ) : error ? (
          <Alert severity="error" sx={{ mt: 2 }}>
            This message draft is unavailable right now.
          </Alert>
        ) : unavailableReason ? (
          <Alert severity="info" sx={{ mt: 2 }}>
            {unavailableReason}
          </Alert>
        ) : message ? (
          <Box sx={{ mt: 3, p: 2, borderRadius: 2, bgcolor: "background.default" }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>
              Confidence {message.confidenceScore}%
            </Typography>
            {message.subject ? (
              <Typography variant="subtitle2">Subject: {message.subject}</Typography>
            ) : null}
            <Typography variant="body2" sx={{ mt: message.subject ? 1 : 0 }}>
              {message.message}
            </Typography>
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Select a customer to generate this draft.
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

function TextAnalysisCard({
  title,
  buttonLabel,
  value,
  onChange,
  onRun,
  result,
  error
}: {
  title: string;
  buttonLabel: string;
  value: string;
  onChange: (value: string) => void;
  onRun: () => Promise<void>;
  result: AiInsight | null;
  error: string | null;
}) {
  return (
    <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider", height: "100%" }}>
      <CardContent>
        <Typography variant="h6">{title}</Typography>
        <TextField
          multiline
          minRows={5}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          fullWidth
          sx={{ mt: 2 }}
        />
        <Button variant="contained" sx={{ mt: 2 }} onClick={() => void onRun()}>
          {buttonLabel}
        </Button>
        {error ? <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert> : null}
        {result ? (
          <Box sx={{ mt: 3 }}>
            <Typography variant="body2">{result.summary}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
              Confidence {result.confidenceScore}%
            </Typography>
          </Box>
        ) : null}
      </CardContent>
    </Card>
  );
}

function SearchCard({
  query,
  onChange,
  onRun,
  result,
  error
}: {
  query: string;
  onChange: (value: string) => void;
  onRun: () => Promise<void>;
  result: AiSearchResult | null;
  error: string | null;
}) {
  return (
    <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider", height: "100%" }}>
      <CardContent>
        <Stack direction="row" spacing={1} alignItems="center">
          <SearchIcon color="primary" />
          <Typography variant="h6">Natural Language Search</Typography>
        </Stack>
        <TextField
          fullWidth
          label="Search Query"
          value={query}
          onChange={(event) => onChange(event.target.value)}
          sx={{ mt: 2 }}
        />
        <Button variant="contained" sx={{ mt: 2 }} onClick={() => void onRun()}>
          Search
        </Button>
        {error ? <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert> : null}
        {result ? (
          <Stack spacing={1.5} sx={{ mt: 3 }}>
            <Typography variant="caption" color="text.secondary">
              Interpreted Filters: {Object.keys(result.interpretedFilters).length ? JSON.stringify(result.interpretedFilters) : "None"}
            </Typography>
            {result.results.map((item) => (
              <Box key={item.id} sx={{ p: 1.5, borderRadius: 2, bgcolor: "background.default" }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {item.fullName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {item.primaryBranch ?? "No Branch"} | {item.delinquencyBucket ?? "No Bucket"} | {item.riskLevel}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                  {item.matchReason}
                </Typography>
              </Box>
            ))}
          </Stack>
        ) : null}
      </CardContent>
    </Card>
  );
}

function ChatAssistantCard({
  query,
  onChange,
  onRun,
  result,
  error
}: {
  query: string;
  onChange: (value: string) => void;
  onRun: () => Promise<void>;
  result: AiInsight | null;
  error: string | null;
}) {
  return (
    <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
      <CardContent>
        <Stack direction="row" spacing={1} alignItems="center">
          <SmartToyIcon color="primary" />
          <Typography variant="h6">Chat Assistant</Typography>
        </Stack>
        <TextField
          fullWidth
          label="Ask FinBridge AI"
          value={query}
          onChange={(event) => onChange(event.target.value)}
          sx={{ mt: 2 }}
        />
        <Button variant="contained" sx={{ mt: 2 }} onClick={() => void onRun()}>
          Send
        </Button>
        {error ? <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert> : null}
        {result ? (
          <Box sx={{ mt: 3, p: 2, borderRadius: 2, bgcolor: "background.default" }}>
            <Typography variant="body2">{result.summary}</Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 2 }}>
              {result.recommendedActions.map((action) => (
                <Chip key={action} size="small" label={action} variant="outlined" />
              ))}
            </Stack>
          </Box>
        ) : null}
      </CardContent>
    </Card>
  );
}
