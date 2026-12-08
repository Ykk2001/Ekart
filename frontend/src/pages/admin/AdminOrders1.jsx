
import React, { useEffect, useState } from "react";
import axios from "axios";

import {
  Box,
  Card,
  CardHeader,
  Chip,
  Container,
  Divider,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  Avatar,
  IconButton,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
} from "@mui/material";

import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";

// Order delivery status sequence
const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for delivery",
  "Delivered",
];

const AdminOrders = () => {
  // Orders state
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Status dialog state
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [nextStatus, setNextStatus] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState("");

  const accessToken = localStorage.getItem("accessToken");

  // ==========================================
  // FETCH ALL ORDERS
  // ==========================================

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const { data } = await axios.get(
        `${import.meta.env.VITE_URL}/api/v1/orders/all`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (data.success) {
        setOrders(data.orders || []);
        console.log("All orders:", data.orders);
      }
    } catch (error) {
      console.error("Failed to fetch admin orders:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [accessToken]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // ==========================================
  // GET NEXT DELIVERY STATUS
  // ==========================================

  const getNextStatus = (currentStatus) => {
    const currentIndex = ORDER_STATUSES.indexOf(
      currentStatus || "Pending"
    );

    if (
      currentIndex === -1 ||
      currentIndex === ORDER_STATUSES.length - 1
    ) {
      return "";
    }

    return ORDER_STATUSES[currentIndex + 1];
  };

  // ==========================================
  // OPEN STATUS DIALOG
  // ==========================================

  const openStatusDialog = (order) => {
    const next = getNextStatus(order.orderStatus);

    setSelectedOrder(order);
    setNextStatus(next);
    setStatusMessage("");
    setStatusError("");
    setStatusDialogOpen(true);
  };

  // ==========================================
  // CLOSE STATUS DIALOG
  // ==========================================

  const closeStatusDialog = () => {
    if (updatingStatus) return;

    setStatusDialogOpen(false);
    setSelectedOrder(null);
    setNextStatus("");
    setStatusMessage("");
    setStatusError("");
  };
   
  // ==========================================
  // UPDATE ORDER STATUS
  // ==========================================

  const handleUpdateOrderStatus = async () => {
    if (!selectedOrder || !nextStatus) return;

    try {
      setUpdatingStatus(true);
      setStatusError("");

      const { data } = await axios.put(
        `${import.meta.env.VITE_URL}/api/v1/orders/${selectedOrder._id}/status`,
        {
          orderStatus: nextStatus,
          message: statusMessage.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
          },
        }
      );

      if (data.success) {
        // Update the selected order in the existing orders array
        setOrders((previousOrders) =>
          previousOrders.map((order) =>
            order._id === selectedOrder._id
              ? data.order
              : order
          )
        );

        closeStatusDialog();
      }
    } catch (error) {
      console.error("Order status update failed:", error);

      setStatusError(
        error.response?.data?.message ||
          "Unable to update order status. Please try again."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  // ==========================================
  // STATUS CHIP DESIGN
  // ==========================================
  
  const getStatusChip = (status) => {
    const s = status?.toLowerCase();

    if (
      s === "paid" ||
      s === "completed" ||
      s === "delivered"
    ) {
      return (
        <Chip
          label={status}
          size="medium"
          sx={{
            fontWeight: 700,
            fontSize: "0.875rem",
            px: 0.5,
            py: 0.25,
            bgcolor: "#ecfdf5",
            color: "#059669",
            border: "1px solid #a7f3d0",
          }}
        />
      );
    }

    if (
      s === "pending" ||
      s === "processing" ||
      s === "confirmed" ||
      s === "shipped" ||
      s === "out for delivery"
    ) {
      return (
        <Chip
          label={status}
          size="medium"
          sx={{
            fontWeight: 700,
            fontSize: "0.875rem",
            px: 0.5,
            py: 0.25,
            bgcolor: "#fffbeb",
            color: "#d97706",
            border: "1px solid #fde68a",
          }}
        />
      );
    }

    if (
      s === "failed" ||
      s === "cancelled"
    ) {
      return (
        <Chip
          label={status}
          size="medium"
          sx={{
            fontWeight: 700,
            fontSize: "0.875rem",
            px: 0.5,
            py: 0.25,
            bgcolor: "#fef2f2",
            color: "#dc2626",
            border: "1px solid #fecaca",
          }}
        />
      );
    }

    if (s === "refunded") {
      return (
        <Chip
          label={status}
          size="medium"
          sx={{
            fontWeight: 700,
            bgcolor: "#eff6ff",
            color: "#2563eb",
            border: "1px solid #bfdbfe",
          }}
        />
      );
    }

    return (
      <Chip
        label={status || "Unknown"}
        size="medium"
        sx={{
          fontWeight: 700,
          fontSize: "0.875rem",
          px: 0.5,
          py: 0.25,
          bgcolor: "#f3f4f6",
          color: "#4b5563",
          border: "1px solid #e5e7eb",
        }}
      />
    );
  };

  // ==========================================
  // JSX
  // ==========================================

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        py: { xs: 4, md: 6 },
        px: { xs: 2, sm: 3, md: 4 },
        backgroundColor: "#fafbfc",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <Container maxWidth="xl" sx={{ px: { xs: 0, sm: 1 } }}>

        {/* HEADER SECTION */}

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            gap: 2,
            mb: 4,
          }}
        >
          <Box>
            <Typography
              variant="h4"
              fontWeight={700}
              color="#1e293b"
              letterSpacing="-0.5px"
            >
              Orders Management
            </Typography>

            <Typography
              variant="body1"
              color="#64748b"
              mt={0.5}
              fontSize="1.05rem"
            >
              Monitor customer transactions, order status, and details in
              real-time.
            </Typography>
          </Box>

          <Tooltip title="Refresh Orders">
            <IconButton
              onClick={fetchOrders}
              disabled={loading}
              sx={{
                bgcolor: "#fff",
                border: "1px solid #e2e8f0",
                boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                p: 1.25,
                "&:hover": { bgcolor: "#f8fafc" },
              }}
            >
              <RefreshIcon fontSize="medium" color="action" />
            </IconButton>
          </Tooltip>
        </Box>

        {/* ORDERS CARD */}

        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: "1px solid #e2e8f0",
            boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
            overflow: "hidden",
          }}
        >
          <CardHeader
            sx={{ px: 3.5, py: 3, bgcolor: "#ffffff" }}
            title={
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box
                  sx={{
                    display: "flex",
                    p: 1,
                    borderRadius: 2,
                    bgcolor: "primary.50",
                    color: "primary.main",
                  }}
                >
                  <ReceiptLongOutlinedIcon fontSize="medium" />
                </Box>

                <Typography
                  variant="h6"
                  fontWeight={700}
                  color="#1e293b"
                  fontSize="1.25rem"
                >
                  All Orders
                </Typography>

                <Chip
                  label={orders.length}
                  size="small"
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    bgcolor: "#f1f5f9",
                    color: "#475569",
                    height: 26,
                  }}
                />
              </Stack>
            }
          />

          <Divider />

          {loading ? (
            <Box sx={{ p: 4 }}>
              {[...Array(6)].map((_, index) => (
                <Skeleton
                  key={index}
                  variant="rectangular"
                  height={64}
                  sx={{ my: 1.5, borderRadius: 1.5 }}
                />
              ))}
            </Box>
          ) : orders.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 12 }}>
              <ReceiptLongOutlinedIcon
                sx={{ fontSize: 72, color: "#cbd5e1", mb: 2 }}
              />

              <Typography
                variant="h6"
                fontWeight={600}
                color="#475569"
                fontSize="1.2rem"
              >
                No orders found
              </Typography>

              <Typography variant="body1" color="#94a3b8" mt={0.5}>
                There are no placed customer orders to display.
              </Typography>
            </Box>
          ) : (
            <>
              <TableContainer component={Paper} elevation={0}>
                <Table
                  sx={{ minWidth: 1100 }}
                  aria-label="admin orders table"
                >
                  <TableHead sx={{ backgroundColor: "#f8fafc" }}>
                    <TableRow>
                      {[
                        "ORDER ID",
                        "USER",
                        "PRODUCTS",
                        "AMOUNT",
                        "PAYMENT STATUS",
                        "DELIVERY STATUS",
                        "ACTION",
                        "DATE",
                      ].map((heading) => (
                        <TableCell
                          key={heading}
                          sx={{
                            fontWeight: 700,
                            color: "#64748b",
                            fontSize: "0.875rem",
                            py: 2.2,
                            letterSpacing: "0.5px",
                          }}
                        >
                          {heading}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {orders
                      .slice(
                        page * rowsPerPage,
                        page * rowsPerPage + rowsPerPage
                      )
                      .map((order) => (
                        <TableRow
                          key={order._id}
                          hover
                          sx={{
                            "&:last-child td, &:last-child th": {
                              border: 0,
                            },
                            transition: "background-color 0.15s ease-in-out",
                          }}
                        >
                          {/* ORDER ID */}

                          <TableCell sx={{ py: 2.5 }}>
                            <Typography
                              fontFamily="monospace"
                              fontWeight={700}
                              fontSize="1rem"
                              color="#4338ca"
                            >
                              #{order._id?.slice(-8) || order._id}
                            </Typography>
                          </TableCell>

                          {/* CUSTOMER */}

                          <TableCell sx={{ py: 2.5 }}>
                            <Stack
                              direction="row"
                              spacing={1.5}
                              alignItems="center"
                            >
                              <Avatar
                                sx={{
                                  width: 40,
                                  height: 40,
                                  fontSize: "1rem",
                                  fontWeight: 600,
                                  bgcolor: "#e0e7ff",
                                  color: "#4338ca",
                                }}
                              >
                                {order.user?.firstName ? (
                                  order.user.firstName
                                    .charAt(0)
                                    .toUpperCase()
                                ) : (
                                  <PersonOutlineOutlinedIcon fontSize="medium" />
                                )}
                              </Avatar>

                              <Box>
                                <Typography
                                  fontWeight={600}
                                  color="#1e293b"
                                  fontSize="0.95rem"
                                >
                                  {order.user?.firstName || "Unknown User"}
                                </Typography>

                                <Typography
                                  color="#64748b"
                                  fontSize="0.85rem"
                                  display="block"
                                >
                                  {order.user?.email || "—"}
                                </Typography>
                              </Box>
                            </Stack>
                          </TableCell>

                          {/* PRODUCTS */}

                          <TableCell sx={{ py: 2.5 }}>
                            <Stack spacing={0.6}>
                              {order.products?.map((p, idx) => {
                                const productName =
                                  p.productName ||
                                  p.title ||
                                  p.name ||
                                  p.productId?.title ||
                                  p.productId?.name ||
                                  "Product";

                                return (
                                  <Typography
                                    key={idx}
                                    color="#64748b"
                                    fontSize="0.95rem"
                                  >
                                    <Box
                                      component="span"
                                      fontWeight={600}
                                      color="#1e293b"
                                    >
                                      {productName}
                                    </Box>{" "}

                                    <Box
                                      component="span"
                                      color="#94a3b8"
                                      fontSize="0.9rem"
                                    >
                                      × {p.quantity || 1}
                                    </Box>
                                  </Typography>
                                );
                              })}
                            </Stack>
                          </TableCell>

                          {/* TOTAL AMOUNT */}

                          <TableCell sx={{ py: 2.5 }}>
                            <Typography
                              fontWeight={700}
                              color="#0f172a"
                              fontSize="1.05rem"
                            >
                              ₹{order.amount?.toLocaleString("en-IN") || 0}
                            </Typography>
                          </TableCell>

                          {/* PAYMENT STATUS */}

                          <TableCell sx={{ py: 2.5 }}>
                            {getStatusChip(order.status)}
                          </TableCell>

                          {/* DELIVERY STATUS */}

                          <TableCell sx={{ py: 2.5 }}>
                            {getStatusChip(order.orderStatus || "Pending")}
                          </TableCell>

                          {/* ACTION */}

                          <TableCell sx={{ py: 2.5 }}>
                            {order.status !== "Paid" ? (
                              <Typography
                                color="text.secondary"
                                variant="body2"
                              >
                                Payment required
                              </Typography>
                            ) : ["Delivered", "Cancelled"].includes(
                                order.orderStatus
                              ) ? (
                              <Chip
                                label={order.orderStatus}
                                size="small"
                                color={
                                  order.orderStatus === "Delivered"
                                    ? "success"
                                    : "error"
                                }
                                variant="outlined"
                              />
                            ) : (
                              <Button
                                variant="contained"
                                size="small"
                                startIcon={<LocalShippingOutlinedIcon />}
                                onClick={() => openStatusDialog(order)}
                                sx={{
                                  textTransform: "none",
                                  borderRadius: 2,
                                  fontWeight: 600,
                                  whiteSpace: "nowrap",
                                }}
                              >
                                Update Status
                              </Button>
                            )}
                          </TableCell>

                          {/* DATE */}

                          <TableCell sx={{ py: 2.5 }}>
                            <Typography
                              color="#64748b"
                              fontSize="0.95rem"
                            >
                              {order.createdAt
                                ? new Date(
                                    order.createdAt
                                  ).toLocaleDateString("en-IN", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  })
                                : "—"}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* PAGINATION */}

              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={orders.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                sx={{
                  borderTop: "1px solid #f1f5f9",
                  color: "#475569",
                  ".MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows":
                    {
                      fontSize: "0.9rem",
                      fontWeight: 500,
                    },
                  ".MuiTablePagination-select": {
                    fontSize: "0.9rem",
                  },
                }}
              />
            </>
          )}
        </Card>

        {/* UPDATE STATUS DIALOG */}

        <Dialog
          open={statusDialogOpen}
          onClose={closeStatusDialog}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle fontWeight={700}>
            Update Order Status
          </DialogTitle>

          <DialogContent>
            {selectedOrder && (
              <Stack spacing={2.5} mt={1}>
                <Alert severity="info">
                  Updating order #{selectedOrder._id.slice(-8)}
                </Alert>

                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Current delivery status
                  </Typography>

                  <Typography fontWeight={700}>
                    {selectedOrder.orderStatus || "Pending"}
                  </Typography>
                </Box>

                <TextField
                  select
                  fullWidth
                  label="Next Delivery Status"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  disabled={!nextStatus}
                >
                  {nextStatus && (
                    <MenuItem value={nextStatus}>
                      {nextStatus}
                    </MenuItem>
                  )}
                </TextField>

                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Status Update Message (Optional)"
                  placeholder="Example: Your order has been shipped."
                  value={statusMessage}
                  onChange={(e) => setStatusMessage(e.target.value)}
                />

                {statusError && (
                  <Alert severity="error">
                    {statusError}
                  </Alert>
                )}
              </Stack>
            )}
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={closeStatusDialog}
              disabled={updatingStatus}
              color="inherit"
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={handleUpdateOrderStatus}
              disabled={!nextStatus || updatingStatus}
            >
              {updatingStatus ? "Updating..." : "Confirm Update"}
            </Button>
          </DialogActions>
        </Dialog>

      </Container>
    </Box>
  );
};

export default AdminOrders;
