
import React from "react";

import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  Box,
  Chip,
  Divider,
  Stack,
  Step,
  StepContent,
  StepLabel,
  Stepper,
  Typography,
} from "@mui/material";

import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for delivery",
  "Delivered",
];

const OrderTrackingTimeline = ({orderStatus, order }) => {
  if (!order) return null;

  const currentStatus = orderStatus|| order.orderStatus || "Pending";
  const statusHistory = order.statusHistory || [];

  // Find the latest history entry for each status
  const historyMap = {};

  statusHistory.forEach((item) => {
    historyMap[item.status] = item;
  });

  // Handle cancelled orders separately
  const isCancelled = currentStatus === "Cancelled";

  // Find the last delivery stage before cancellation
  const previousStatus = [...statusHistory]
    .reverse()
    .find((item) => ORDER_STATUSES.includes(item.status));//here we will get last orderStatus

  const progressStatus = isCancelled
    ? previousStatus?.status || "Pending"
    : currentStatus;

  const currentIndex = ORDER_STATUSES.indexOf(progressStatus);

  // Format date and time
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Accordion
      elevation={0}
      sx={{
        mt: 2,
        border: "1px solid #e2e8f0",
        borderRadius: "12px !important",
        "&:before": {
          display: "none",
        },
        overflow: "hidden",
      }}
    >
      {/* ACCORDION HEADER */}

      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          px: 2.5,
          py: 1,
          bgcolor: "#f8fafc",
          "& .MuiAccordionSummary-content": {
            alignItems: "center",
            gap: 1.5,
          },
        }}
      >
        <LocalShippingOutlinedIcon
          color="primary"
          sx={{ fontSize: 25 }}
        />

        <Box sx={{ flexGrow: 1 }}>
          <Typography fontWeight={700} color="#1e293b">
            Track Your Order
          </Typography>

          <Typography variant="caption" color="text.secondary">
            Current status: {currentStatus}
          </Typography>
        </Box>

        <Chip
          label={currentStatus}
          size="small"
          color={
            isCancelled
              ? "error"
              : currentStatus === "Delivered"
              ? "success"
              : "primary"
          }
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
        
      </AccordionSummary>

      <Divider />

      {/* ACCORDION CONTENT */}

      <AccordionDetails sx={{ p: { xs: 2, sm: 3 } }}>
        {/* CANCELLED ORDER MESSAGE */}

        {isCancelled && (
          <Alert
            severity="error"
            icon={<CancelOutlinedIcon />}
            sx={{ mb: 3, borderRadius: 2 }}
          >
            <Typography fontWeight={700}>
              This order has been cancelled.
            </Typography>

            {order.cancellationReason && (
              <Typography variant="body2" mt={0.5}>
                Reason: {order.cancellationReason}
              </Typography>
            )}

            {order.cancelledAt && (
              <Typography variant="caption" display="block" mt={0.5}>
                Cancelled on: {formatDate(order.cancelledAt)}
              </Typography>
            )}
          </Alert>
        )}

        {/* DELIVERY TIMELINE */}

        <Stepper
          activeStep={
            isCancelled
              ? currentIndex
              : currentIndex === ORDER_STATUSES.length - 1
              ? ORDER_STATUSES.length
              : Math.max(currentIndex, 0)
          }
          orientation="vertical"
        >
          {ORDER_STATUSES.map((status, index) => {
            const history = historyMap[status];

            const isCompleted =
              index < currentIndex ||
              (!isCancelled && currentStatus === "Delivered");

            const isActive =
              !isCancelled && index === currentIndex;

            return (
              <Step
                key={status}
                completed={isCompleted}
              >
                <StepLabel
                  StepIconComponent={() => {
                    if (isCompleted) {
                      return (
                        <CheckCircleOutlineIcon
                          sx={{
                            color: "#16a34a",
                            fontSize: 27,
                          }}
                        />
                      );
                    }

                    if (isActive) {
                      return (
                        <AccessTimeOutlinedIcon
                          sx={{
                            color: "#2563eb",
                            fontSize: 27,
                          }}
                        />
                      );
                    }

                    return (
                      <Box
                        sx={{
                          width: 25,
                          height: 25,
                          borderRadius: "50%",
                          border: "2px solid #cbd5e1",
                          bgcolor: "#fff",
                        }}
                      />
                    );
                  }}
                >
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    spacing={1}
                  >
                    <Typography
                      fontWeight={isActive || isCompleted ? 700 : 500}
                      color={
                        isCompleted
                          ? "#16a34a"
                          : isActive
                          ? "#2563eb"
                          : "#94a3b8"
                      }
                    >
                      {status === "Pending"
                        ? "Order Placed"
                        : status}
                    </Typography>

                    {isActive && (
                      <Chip
                        label="Current Status"
                        size="small"
                        color="primary"
                        sx={{ height: 22, fontSize: "0.7rem" }}
                      />
                    )}
                  </Stack>
                </StepLabel>

                <StepContent>
                  <Box sx={{ pb: 1 }}>
                    {history?.message && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        {history.message}
                      </Typography>
                    )}

                    {history?.updatedAt && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                        mt={0.5}
                      >
                        {formatDate(history.updatedAt)}
                      </Typography>
                    )}

                    {!history && isActive && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Your order is currently at this stage.
                      </Typography>
                    )}
                  </Box>
                </StepContent>
                
              </Step>
            );
          })}
        </Stepper>

        {/* CANCELLED HISTORY ENTRY */}

        {isCancelled && historyMap.Cancelled && (
          <Box
            sx={{
              ml: 1,
              mt: 2,
              pl: 3,
              borderLeft: "2px solid #fecaca",
            }}
          >
            <Typography fontWeight={700} color="error">
              Order Cancelled
            </Typography>

            {historyMap.Cancelled.message && (
              <Typography variant="body2" color="text.secondary">
                {historyMap.Cancelled.message}
              </Typography>
            )}

            {historyMap.Cancelled.updatedAt && (
              <Typography
                variant="caption"
                color="text.secondary"
              >
                {formatDate(historyMap.Cancelled.updatedAt)}
              </Typography>
            )}
          </Box>
        )}

        {/* NO HISTORY MESSAGE */}

        {statusHistory.length === 0 && (
          <Alert severity="info" sx={{ mt: 2 }}>
            Detailed tracking history is not available for this order yet.
          </Alert>
        )}
      </AccordionDetails>

    </Accordion>
  );
};

export default OrderTrackingTimeline;
