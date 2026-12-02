import React from 'react'
import {
  FaShoppingCart,
  FaBolt,
  FaTrophy,
  FaArrowRight,
  FaArrowUp,
  FaPlus,
  FaCube,
  FaClipboardList,
  FaUsers,
} from 'react-icons/fa'
import './DashboardThree.css'

/* ------------------------------------------------------------------ */
/* Data – edit these arrays (or pass real data from your API)          */
/* ------------------------------------------------------------------ */

const ORDERS = [
  {
    id: '#DG1001',
    customer: 'Rohit Sharma',
    product: 'Sandalwood Agarbatti',
    date: '02 Dec 2026',
    amount: 1250,
    status: 'Delivered',
  },
  {
    id: '#DG1002',
    customer: 'Priya Das',
    product: 'Rose Flora Incense',
    date: '01 Dec 2026',
    amount: 980,
    status: 'Processing',
  },
  {
    id: '#DG1003',
    customer: 'Amit Kumar',
    product: 'Premium Chandan',
    date: '01 Dec 2026',
    amount: 1570,
    status: 'Shipped',
  },
  {
    id: '#DG1004',
    customer: 'Neha Singh',
    product: 'Temple Special',
    date: '30 Nov 2026',
    amount: 850,
    status: 'Delivered',
  },
]

const ACTIONS = [
  {
    id: 'add',
    label: 'Add Product',
    href: '/admin/products/add',
    theme: 'green',
    icon: <FaPlus />,
  },
  {
    id: 'manage',
    label: 'Manage Products',
    href: '/admin/products',
    theme: 'blue',
    icon: <FaCube />,
  },
  {
    id: 'orders',
    label: 'View Orders',
    href: '/admin/orders',
    theme: 'amber',
    icon: <FaClipboardList />,
  },
  {
    id: 'team',
    label: 'Manage Team',
    href: '/admin/team',
    theme: 'purple',
    icon: <FaUsers />,
  },
]

/* `image` is optional – set it to an imported file to show a real photo,
   e.g. image: chandanImg. Without it a styled product box is drawn. */
const PRODUCTS = [
  {
    id: 'chandan',
    name: 'Premium Chandan',
    units: 850,
    price: 142500,
    growth: 15,
    image: null,
    boxFrom: '#ffd54a',
    boxTo: '#d99a12',
  },
  {
    id: 'sandalwood',
    name: 'Sandalwood Bliss',
    units: 720,
    price: 118000,
    growth: 12,
    image: null,
    boxFrom: '#c98a4b',
    boxTo: '#7a4a22',
  },
  {
    id: 'rose',
    name: 'Rose Flora',
    units: 640,
    price: 98750,
    growth: 10,
    image: null,
    boxFrom: '#e8484f',
    boxTo: '#a4151f',
  },
]

const formatRupee = (n) => `₹${new Intl.NumberFormat('en-IN').format(n)}`

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const DashboardThree = () => {
  return (
    <section className="DashboardThree">
      <div className="DashboardThree-grid">
        {/* Recent Orders */}
        <div className="DashboardThree-card DashboardThree-orders">
          <div className="DashboardThree-head">
            <h3 className="DashboardThree-title">
              <FaShoppingCart className="DashboardThree-titleIcon" />
              Recent Orders
            </h3>
            <a className="DashboardThree-viewAll" href="/admin/orders">
              View All
              <FaArrowRight className="DashboardThree-viewAllIcon" />
            </a>
          </div>

          <table className="DashboardThree-table">
            <thead className="DashboardThree-thead">
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {ORDERS.map((order) => (
                <tr key={order.id} className="DashboardThree-row">
                  <td data-label="Order ID" className="DashboardThree-orderId">
                    {order.id}
                  </td>
                  <td data-label="Customer">{order.customer}</td>
                  <td data-label="Product">{order.product}</td>
                  <td data-label="Date">{order.date}</td>
                  <td data-label="Amount" className="DashboardThree-amount">
                    {formatRupee(order.amount)}
                  </td>
                  <td data-label="Status">
                    <span
                      className={`DashboardThree-status DashboardThree-status--${order.status.toLowerCase()}`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Quick Actions */}
        <div className="DashboardThree-card DashboardThree-actions">
          <div className="DashboardThree-head">
            <h3 className="DashboardThree-title">
              <FaBolt className="DashboardThree-titleIcon" />
              Quick Actions
            </h3>
          </div>

          <div className="DashboardThree-actionGrid">
            {ACTIONS.map((action) => (
              <a
                key={action.id}
                href={action.href}
                className={`DashboardThree-action DashboardThree-action--${action.theme}`}
              >
                <span className="DashboardThree-actionIcon">{action.icon}</span>
                <span className="DashboardThree-actionLabel">{action.label}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="DashboardThree-card DashboardThree-products">
          <div className="DashboardThree-head">
            <h3 className="DashboardThree-title">
              <FaTrophy className="DashboardThree-titleIcon" />
              Top Selling Products
            </h3>
            <a className="DashboardThree-viewAll" href="/admin/products">
              View All
              <FaArrowRight className="DashboardThree-viewAllIcon" />
            </a>
          </div>

          <ul className="DashboardThree-productList">
            {PRODUCTS.map((product) => (
              <li key={product.id} className="DashboardThree-product">
                <div
                  className="DashboardThree-thumb"
                  style={{
                    '--dt3-box-from': product.boxFrom,
                    '--dt3-box-to': product.boxTo,
                  }}
                >
                  {product.image ? (
                    <img
                      className="DashboardThree-thumbImg"
                      src={product.image}
                      alt={product.name}
                    />
                  ) : (
                    <span className="DashboardThree-thumbBox" aria-hidden="true">
                      <span className="DashboardThree-thumbLabel" />
                    </span>
                  )}
                </div>

                <div className="DashboardThree-productInfo">
                  <p className="DashboardThree-productName">{product.name}</p>
                  <p className="DashboardThree-productUnits">
                    {new Intl.NumberFormat('en-IN').format(product.units)} Units Sold
                  </p>
                </div>

                <div className="DashboardThree-productMeta">
                  <p className="DashboardThree-productPrice">
                    {formatRupee(product.price)}
                  </p>
                  <span className="DashboardThree-badge">
                    <FaArrowUp className="DashboardThree-badgeIcon" />+{product.growth}%
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export default DashboardThree