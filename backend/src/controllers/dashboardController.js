import { query } from "../config/db.js";
import { successResponse, errorResponse } from "../helpers/responseHelper.js";
import logger from "../config/logger.js";

// @desc    Get Dashboard Statistics
// @route   GET /api/dashboard/stats
export const getDashboardStats = async (req, res) => {
  try {
    const [totalOrders] = await query("SELECT COUNT(*) as total FROM orders WHERE deleted_at IS NULL");
    const [totalProducts] = await query("SELECT COUNT(*) as total FROM products WHERE deleted_at IS NULL AND status = 'active'");
    const [totalCategories] = await query("SELECT COUNT(*) as total FROM categories WHERE deleted_at IS NULL AND status = 'active'");
    const [totalCustomers] = await query("SELECT COUNT(*) as total FROM customers WHERE deleted_at IS NULL AND status = 'active'");

    const [todayOrders] = await query("SELECT COUNT(*) as total, COALESCE(SUM(total_amount), 0) as revenue FROM orders WHERE DATE(created_at) = CURDATE() AND deleted_at IS NULL");
    const [monthlyRevenue] = await query("SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE()) AND order_status = 'delivered' AND deleted_at IS NULL");

    const [recentOrders] = await query(
      "SELECT id, order_number, customer_id, total_amount, order_status, payment_status, created_at FROM orders WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 10"
    );

    const [topProducts] = await query(
      "SELECT p.id, p.name, p.thumbnail, p.price, p.total_sales, SUM(oi.quantity) as total_qty FROM products p JOIN order_items oi ON p.id = oi.product_id JOIN orders o ON oi.order_id = o.id WHERE o.order_status = 'delivered' AND p.deleted_at IS NULL GROUP BY p.id ORDER BY total_qty DESC LIMIT 10"
    );

    // Monthly revenue for last 12 months
    const [monthlyRevenueData] = await query(
      "SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COALESCE(SUM(total_amount), 0) as revenue, COUNT(*) as orders_count FROM orders WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH) AND order_status = 'delivered' AND deleted_at IS NULL GROUP BY DATE_FORMAT(created_at, '%Y-%m') ORDER BY month ASC"
    );

    // Order status distribution
    const [orderStatusCounts] = await query(
      "SELECT order_status, COUNT(*) as count FROM orders WHERE deleted_at IS NULL GROUP BY order_status"
    );

    // Low stock products
    const [lowStock] = await query(
      "SELECT COUNT(*) as total FROM products WHERE stock <= low_stock_threshold AND stock > 0 AND deleted_at IS NULL AND status = 'active'"
    );
    const [outOfStock] = await query(
      "SELECT COUNT(*) as total FROM products WHERE stock <= 0 AND deleted_at IS NULL AND status = 'active'"
    );

    return successResponse(res, {
      statistics: {
        totalOrders: totalOrders.total,
        totalProducts: totalProducts.total,
        totalCategories: totalCategories.total,
        totalCustomers: totalCustomers.total,
        todayOrders: todayOrders.total,
        todayRevenue: parseFloat(todayOrders.revenue),
        monthlyRevenue: parseFloat(monthlyRevenue.total),
        lowStock: lowStock.total,
        outOfStock: outOfStock.total,
      },
      recentOrders,
      topProducts,
      revenueAnalytics: monthlyRevenueData,
      orderStatusDistribution: orderStatusCounts,
    });
  } catch (error) {
    logger.error("Dashboard stats error:", error);
    return errorResponse(res, "Failed to fetch dashboard statistics", 500);
  }
};

// @desc    Get Revenue Analytics
// @route   GET /api/dashboard/revenue
export const getRevenueAnalytics = async (req, res) => {
  try {
    const period = req.query.period || "monthly";

    let groupFormat, dateCondition;
    if (period === "daily") {
      groupFormat = "DATE_FORMAT(created_at, '%Y-%m-%d')";
      dateCondition = "created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)";
    } else if (period === "yearly") {
      groupFormat = "DATE_FORMAT(created_at, '%Y')";
      dateCondition = "created_at >= DATE_SUB(CURDATE(), INTERVAL 5 YEAR)";
    } else {
      groupFormat = "DATE_FORMAT(created_at, '%Y-%m')";
      dateCondition = "created_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)";
    }

    const [revenue] = await query(
      `SELECT ${groupFormat} as period, COALESCE(SUM(total_amount), 0) as revenue, COUNT(*) as orders_count FROM orders WHERE ${dateCondition} AND order_status = 'delivered' AND deleted_at IS NULL GROUP BY period ORDER BY period ASC`
    );

    const [totalRevenue] = await query("SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE order_status = 'delivered' AND deleted_at IS NULL");
    const [avgOrderValue] = await query("SELECT COALESCE(AVG(total_amount), 0) as avg FROM orders WHERE order_status = 'delivered' AND deleted_at IS NULL");

    return successResponse(res, {
      revenue,
      totalRevenue: parseFloat(totalRevenue[0].total),
      averageOrderValue: parseFloat(avgOrderValue[0].avg),
    });
  } catch (error) {
    logger.error("Revenue analytics error:", error);
    return errorResponse(res, "Failed to fetch revenue analytics", 500);
  }
};

// @desc    Get Sales Analytics
// @route   GET /api/dashboard/sales
export const getSalesAnalytics = async (req, res) => {
  try {
    const [todaySales] = await query("SELECT COALESCE(SUM(total_amount), 0) as total, COUNT(*) as orders FROM orders WHERE DATE(created_at) = CURDATE() AND deleted_at IS NULL");
    const [weekSales] = await query("SELECT COALESCE(SUM(total_amount), 0) as total, COUNT(*) as orders FROM orders WHERE WEEK(created_at) = WEEK(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE()) AND deleted_at IS NULL");
    const [monthSales] = await query("SELECT COALESCE(SUM(total_amount), 0) as total, COUNT(*) as orders FROM orders WHERE MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE()) AND deleted_at IS NULL");

    const [salesByCategory] = await query(
      "SELECT c.name, COUNT(oi.id) as total_sales, SUM(oi.total_price) as revenue FROM categories c JOIN products p ON c.id = p.category_id JOIN order_items oi ON p.id = oi.product_id JOIN orders o ON oi.order_id = o.id WHERE o.order_status = 'delivered' AND o.deleted_at IS NULL GROUP BY c.id ORDER BY revenue DESC LIMIT 10"
    );

    return successResponse(res, {
      today: { sales: parseFloat(todaySales[0].total), orders: todaySales[0].orders },
      thisWeek: { sales: parseFloat(weekSales[0].total), orders: weekSales[0].orders },
      thisMonth: { sales: parseFloat(monthSales[0].total), orders: monthSales[0].orders },
      salesByCategory,
    });
  } catch (error) {
    logger.error("Sales analytics error:", error);
    return errorResponse(res, "Failed to fetch sales analytics", 500);
  }
};

// @desc    Get Order Analytics
// @route   GET /api/dashboard/orders
export const getOrderAnalytics = async (req, res) => {
  try {
    const [statusCounts] = await query(
      "SELECT order_status, COUNT(*) as count FROM orders WHERE deleted_at IS NULL GROUP BY order_status"
    );

    const [paymentStatuses] = await query(
      "SELECT payment_status, COUNT(*) as count FROM orders WHERE deleted_at IS NULL GROUP BY payment_status"
    );

    const [monthlyOrders] = await query(
      "SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as total FROM orders WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH) AND deleted_at IS NULL GROUP BY month ORDER BY month ASC"
    );

    return successResponse(res, {
      orderStatusDistribution: statusCounts,
      paymentStatusDistribution: paymentStatuses,
      monthlyOrders,
    });
  } catch (error) {
    logger.error("Order analytics error:", error);
    return errorResponse(res, "Failed to fetch order analytics", 500);
  }
};