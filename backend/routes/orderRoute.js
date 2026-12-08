import express from 'express'
import { isAdmin, isAuthenticated } from '../middleware/isAuthenticated.js';
import { createOrder, getAllOrdersAdmin, getMyOrder, getSalesData, getUserOrders, verifyPayment ,cancelOrder,updateOrderStatus} from '../controllers/orderController.js';

const router=express.Router();

router.post('/create-order',isAuthenticated,createOrder)

router.post('/verify-payment',isAuthenticated,verifyPayment)

router.get('/myorder',isAuthenticated,getMyOrder);//this can visisble to the user only

// cancel order api
router.put('/:id/cancel',isAuthenticated,cancelOrder);

//below is the admin routes
router.get('/user-order/:userId',isAuthenticated,isAdmin,getUserOrders);//this can visible to the admin only

router.get('/all',isAuthenticated,isAdmin,getAllOrdersAdmin);//this can visible to the admin only

router.get('/sales',isAuthenticated,isAdmin,getSalesData);//retrive the sales Data

router.put('/:id/status',isAuthenticated,isAdmin,updateOrderStatus);//update the orderStatus by admin
export default router;