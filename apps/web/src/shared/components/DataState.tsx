import { Alert, Box, Button, CircularProgress, Stack, Typography } from "@mui/material";

export function LoadingState({
  title = "Loading",
  description = "Please wait while FinBridge loads the latest data."
}: {
  title?: string;
  description?: string;
}) {
  return (
    <Stack spacing={2} alignItems="center" justifyContent="center" sx={{ py: 8 }}>
      <CircularProgress size={28} />
      <Box textAlign="center">
        <Typography variant="h6">{title}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {description}
        </Typography>
      </Box>
    </Stack>
  );
}

export function EmptyState({
  title,
  description
}: {
  title: string;
  description: string;
}) {
  return (
    <Stack spacing={1} alignItems="center" justifyContent="center" sx={{ py: 8 }}>
      <Typography variant="h6">{title}</Typography>
      <Typography variant="body2" color="text.secondary" textAlign="center">
        {description}
      </Typography>
    </Stack>
  );
}

export function ErrorState({
  title,
  description,
  actionLabel,
  onAction
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <Stack spacing={2} sx={{ py: 2 }}>
      <Alert severity="error">{title}</Alert>
      <Typography variant="body2" color="text.secondary">
        {description}
      </Typography>
      {actionLabel && onAction ? (
        <Box>
          <Button variant="outlined" onClick={onAction}>
            {actionLabel}
          </Button>
        </Box>
      ) : null}
    </Stack>
  );
}
