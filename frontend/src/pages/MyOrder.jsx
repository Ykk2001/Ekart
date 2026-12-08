import React, { useEffect, useState } from "react";
import axios from "axios";
import OrderCard from "@/component/OrderCard";

const MyOrder = () => {
  const [userOrder, setUserOrder] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch customer orders
  const getUserOrders = async () => {
    try {
      setLoading(true);
      const accessToken = localStorage.getItem("accessToken");
      const res = await axios.get(
        `${import.meta.env.VITE_URL}/api/v1/orders/myorder`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      if (res.data?.success) {
        setUserOrder(res.data.orders || []);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      setUserOrder([]);
    } finally {
      setLoading(false);
    }
  };

  // cancer order Api
  const handleCancelOrder = async (orderId, reason) => {
    const accessToken = localStorage.getItem("accessToken");

    //debugging
    console.log("Cancel Order ID:", orderId);
    console.log("Access Token:", !!accessToken);

    console.log(
      "Cancel API URL:",
      `${import.meta.env.VITE_URL}/api/v1/orders/${orderId}/cancel`,
    );

    try {
      const res = await axios.put(
        `${import.meta.env.VITE_URL}/api/v1/orders/${orderId}/cancel`,
        { reason },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      if (res.data?.success) {
        //update cancelled order in react state
        setUserOrder((prevOrders) =>
          prevOrders.map((order) =>
            order._id === orderId ? res.data.order : order,
          ),
        );

        return {
          success: true,
          message: res.data.message,
        };
      } //if the response is success then

      return {
        success: false,
        message: "Unable to cancel the order",
      }; //if the response is false then
    } catch (error) {
      
      //debugging
      console.error("Cancel Order Error:", error);
      console.log("Backend Response:", error.response?.data);
      console.log("HTTP Status:", error.response?.status);

      console.error("Cancel order error", error);
      return {
        success: false,
        message: error.response?.data?.message || "Something went wrong",
      };
    }
  };

  useEffect(() => {
    getUserOrders();
  }, []);

  return (
    <OrderCard
      userOrder={userOrder}
      loading={loading}
      onCancelOrder={handleCancelOrder}
    />
  );
};

export default MyOrder;
