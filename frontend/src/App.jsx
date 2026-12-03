import { useEffect, useState } from "react";
import "./App.css";
import LandingPage from "./LandingPage.jsx";

const API_BASE_URL = "https://software-advertiser-majority-fighting.trycloudflare.com";

const PRODUCTS_API = `${API_BASE_URL}/api/products`;
const DISTRIBUTORS_API = `${API_BASE_URL}/api/distributors`;
const INVENTORY_API = `${API_BASE_URL}/api/inventory`;
const RETAILERS_API = `${API_BASE_URL}/api/retailers`;
const ORDERS_API = `${API_BASE_URL}/api/orders`;
const CONNECTIONS_API = `${API_BASE_URL}/api/connections`;

const emptyProduct = {
  name: "",
  sku: "",
  price: "",
  stockQuantity: "",
  minimumStockLevel: ""
};

const emptyDistributor = {
  name: "",
  companyName: "",
  email: "",
  phone: "",
  address: ""
};

const emptyRetailer = {
  name: "",
  ownerName: "",
  phone: "",
  email: "",
  address: ""
};

const emptyInventoryForm = {
  productId: "",
  quantity: "",
  transactionType: "STOCK_IN",
  note: ""
};

const emptyOrderItem = { productId: "", quantity: "1" };

const orderStatuses = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED"
];

function money(value) {
  return "₹" + Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
}

function dateLabel(value) {
  return value ? new Date(value).toLocaleString("en-IN") : "—";
}
/* TRADEBRIDGE DISTRIBUTOR–RETAILER LOGO */
function TradeBridgeLogo() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      {/* Visible light-blue logo background */}
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="12"
        fill="#DCE8F4"
      />

      {/* Distributor warehouse */}
      <path
        d="M4 19L13 12L22 19V36H4V19Z"
        fill="#102C52"
      />
      <path
        d="M8 23H18V36H8V23Z"
        fill="#102C52"
        stroke="#F2B544"
        strokeWidth="1.5"
      />

      {/* Retailer shop */}
      <path
        d="M28 22H44V36H28V22Z"
        fill="#102C52"
      />
      <path
        d="M26 22L29 15H43L46 22H26Z"
        fill="#F2B544"
        stroke="#102C52"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M32 27H40V36H32V27Z"
        fill="#102C52"
        stroke="#F2B544"
        strokeWidth="1.5"
      />

      {/* Trade connection */}
      <path
        d="M19 9H30M26 5L30 9L26 13"
        stroke="#B77B12"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Ground line */}
      <path
        d="M3 39H45"
        stroke="#102C52"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
/* LINE GRAPH FOR DASHBOARD STOCK OVERVIEW */
function StockLineChart({ products, maxStock }) {
  const width = 600;
  const height = 235;
  const left = 48;
  const right = 570;
  const top = 28;
  const bottom = 170;

  const points = products.map((product, index) => {
    const stock = Number(product.stockQuantity || 0);

    const x = products.length === 1
      ? (left + right) / 2
      : left + (index * (right - left)) / (products.length - 1);

    const y = bottom - (stock / Math.max(maxStock, 1)) * (bottom - top);

    return {
      x,
      y,
      stock,
      name: product.name || "Product"
    };
  });

  const linePath = points.map((point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;

    const previous = points[index - 1];
    const midX = (previous.x + point.x) / 2;

    return `C ${midX} ${previous.y}, ${midX} ${point.y}, ${point.x} ${point.y}`;
  }).join(" ");

  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x} ${bottom} L ${points[0].x} ${bottom} Z`
    : "";

  return (
    <div className="stock-line-chart">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="stock-line-svg"
        role="img"
        aria-label="Line graph showing stock quantities of the top five products"
      >
        <defs>
          <linearGradient id="stockAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4d83a8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#4d83a8" stopOpacity="0.02" />
          </linearGradient>

          <linearGradient id="stockLineGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#244b6d" />
            <stop offset="100%" stopColor="#55a69b" />
          </linearGradient>
        </defs>

        {[top, top + 47, top + 94, bottom].map((y, index) => (
          <line
            key={index}
            x1={left}
            y1={y}
            x2={right}
            y2={y}
            stroke="#e9eef3"
            strokeWidth="1"
            strokeDasharray="4 5"
          />
        ))}

        {points.length > 1 && (
          <path d={areaPath} fill="url(#stockAreaGradient)" />
        )}

        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="url(#stockLineGradient)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((point, index) => (
          <g key={index}>
            <circle
              cx={point.x}
              cy={point.y}
              r="9"
              fill="#ffffff"
              stroke="#4b8a9b"
              strokeWidth="3"
            />
            <circle
              cx={point.x}
              cy={point.y}
              r="3.5"
              fill="#244b6d"
            />

            <text
              x={point.x}
              y={Math.max(point.y - 17, 15)}
              textAnchor="middle"
              fill="#244b6d"
              fontSize="12"
              fontWeight="700"
            >
              {point.stock.toLocaleString("en-IN")}
            </text>

            <text
              x={point.x}
              y="198"
              textAnchor="middle"
              fill="#718196"
              fontSize="10"
              fontWeight="600"
            >
              {point.name.length > 11
                ? point.name.slice(0, 10) + "…"
                : point.name}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function statusClass(status) {
  if (status === "DELIVERED" || status === "CONFIRMED") return "status in-stock";
  if (status === "CANCELLED") return "status low";
  if (status === "SHIPPED") return "status in-stock";
  return "status";
}
function MetricCard({ title, label, value, subtitle, detail, icon, color, tone }) {
  return (
    <div className="metric-card">
      <div className="metric-card-content">
        <div>
          <p className="metric-title">{title ?? label}</p>
          <h2>{value}</h2>
          <span className="metric-subtitle">{subtitle ?? detail}</span>
        </div>
        <div className={`metric-icon ${color ?? tone ?? ""}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
export default function App() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [showLanding, setShowLanding] = useState(true);
  const [page, setPage] = useState("Dashboard");

  const [products, setProducts] = useState([]);
  const [distributors, setDistributors] = useState([]);
  const [retailers, setRetailers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderSummary, setOrderSummary] = useState({});
  const [connections, setConnections] = useState([]);
  const [incomingConnections, setIncomingConnections] = useState([]);

  const [inventoryHistory, setInventoryHistory] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");

  const [editingProductId, setEditingProductId] = useState(null);
  const [editingDistributorId, setEditingDistributorId] = useState(null);
  const [editingRetailerId, setEditingRetailerId] = useState(null);

  const [productForm, setProductForm] = useState(emptyProduct);
  const [distributorForm, setDistributorForm] = useState(emptyDistributor);
  const [retailerForm, setRetailerForm] = useState(emptyRetailer);
  const [inventoryForm, setInventoryForm] = useState(emptyInventoryForm);
  const [currentUser, setCurrentUser] = useState(null);
  const role = currentUser?.role || "ADMIN";
  const isAdmin = role === "ADMIN";
  const isDistributor = role === "DISTRIBUTOR";
  const isRetailer = role === "RETAILER";

  const [orderForm, setOrderForm] = useState({
    retailerId: "",
    items: [{ ...emptyOrderItem }]
  });

  const headers = {
    "Content-Type": "application/json",
    Authorization: "Basic " + btoa(username + ":" + password)
  };

  async function request(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: { ...headers, ...options.headers }
    });

if (response.status === 401 || response.status === 403) {
  throw new Error(
    `Authentication failed: ${response.status} at ${url}`
  );
}
    if (!response.ok) {
      let message = "Request failed: " + response.status;
      try {
        const body = await response.json();
        message = body.message || body.error || message;
      } catch {}
      throw new Error(message);
    }

    if (response.status === 204) return null;
    return response.json();
  }

  async function loadProducts(showLoading = true) {
    if (showLoading) setLoading(true);
    setError("");
    try {
      const data = await request(PRODUCTS_API);
      setProducts(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
    } finally {
      if (showLoading) setLoading(false);
    }
  }

  async function loadDistributors(query = "") {
    setLoading(true);
    setError("");
    try {
      const distributorPromise = request(DISTRIBUTORS_API);
      const connectionPromise = isRetailer
        ? request(`${CONNECTIONS_API}/my`)
        : Promise.resolve(null);
      const [data, connectionData] = await Promise.all([distributorPromise, connectionPromise]);
      const allDistributors = Array.isArray(data) ? data : [];
      const filtered = query.trim()
        ? allDistributors.filter((item) =>
            `${item.name || ""} ${item.companyName || ""} ${item.email || ""}`
              .toLowerCase()
              .includes(query.trim().toLowerCase())
          )
        : allDistributors;
      setDistributors(filtered);
      if (isRetailer) setConnections(Array.isArray(connectionData) ? connectionData : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadMyConnections(showLoading = true) {
    if (showLoading) setLoading(true);
    setError("");
    try {
      const data = await request(`${CONNECTIONS_API}/my`);
      setConnections(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
    } finally {
      if (showLoading) setLoading(false);
    }
  }

  async function loadDistributorConnections(showLoading = true) {
    if (showLoading) setLoading(true);
    setError("");
    try {
      const [myData, incomingData] = await Promise.all([
        request(`${CONNECTIONS_API}/my`),
        request(`${CONNECTIONS_API}/incoming`)
      ]);
      setConnections(Array.isArray(myData) ? myData : []);
      setIncomingConnections(Array.isArray(incomingData) ? incomingData : []);
    } catch (e) {
      setError(e.message);
    } finally {
      if (showLoading) setLoading(false);
    }
  }

  function connectionForDistributor(distributorId) {
    return connections.find((connection) =>
      Number(connection.distributor?.id ?? connection.distributorId) === Number(distributorId)
    );
  }

  async function sendConnectionRequest(distributorId) {
    setError("");
    setNotice("");
    try {
      await request(`${CONNECTIONS_API}/request/${distributorId}`, { method: "POST" });
      setNotice("Connection request sent successfully.");
      await loadDistributors(search);
    } catch (e) {
      await loadDistributors(search);
      setError(e.message);
    }
  }

  async function approveConnection(connectionId) {
    setError("");
    setNotice("");
    try {
      await request(`${CONNECTIONS_API}/${connectionId}/approve`, { method: "PATCH" });
      setNotice("Retailer connection approved successfully.");
      await loadDistributorConnections();
    } catch (e) {
      setError(e.message);
    }
  }

  async function rejectConnection(connectionId) {
    setError("");
    setNotice("");
    try {
      await request(`${CONNECTIONS_API}/${connectionId}/reject`, { method: "PATCH" });
      setNotice("Connection request rejected.");
      await loadDistributorConnections();
    } catch (e) {
      setError(e.message);
    }
  }

  async function removeRetailerConnection(connectionId) {
    if (!window.confirm("Remove this retailer connection?")) return;
    setError("");
    setNotice("");
    try {
      await request(`${CONNECTIONS_API}/${connectionId}`, { method: "DELETE" });
      setNotice("Retailer connection removed.");
      await loadDistributorConnections();
    } catch (e) {
      setError(e.message);
    }
  }

  async function loadRetailers(query = "") {
    setLoading(true);
    setError("");
    try {
      const url = query.trim()
        ? `${RETAILERS_API}/search?name=${encodeURIComponent(query.trim())}`
        : RETAILERS_API;
      const data = await request(url);
      setRetailers(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadOrders() {
    setLoading(true);
    setError("");
    try {
      const [orderData, summaryData] = await Promise.all([
        request(ORDERS_API),
        request(`${ORDERS_API}/summary`)
      ]);
      setOrders(Array.isArray(orderData) ? orderData : []);
      setOrderSummary(summaryData || {});
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadInventoryData() {
    setLoading(true);
    setError("");
    try {
      const [productData, historyData, lowStockData] = await Promise.all([
        request(PRODUCTS_API),
        request(`${INVENTORY_API}/history`),
        request(`${INVENTORY_API}/low-stock`)
      ]);
      setProducts(Array.isArray(productData) ? productData : []);
      setInventoryHistory(Array.isArray(historyData) ? historyData : []);
      setLowStockProducts(Array.isArray(lowStockData) ? lowStockData : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      if (currentUser?.role === "RETAILER") {
        const [productData, orderData, summaryData] = await Promise.all([
          request(PRODUCTS_API), request(ORDERS_API), request(`${ORDERS_API}/summary`)
        ]);
        setProducts(Array.isArray(productData) ? productData : []);
        setOrders(Array.isArray(orderData) ? orderData : []);
        setOrderSummary(summaryData || {});
      } else {
        const [productData, historyData, lowStockData] = await Promise.all([
          request(PRODUCTS_API), request(`${INVENTORY_API}/history`), request(`${INVENTORY_API}/low-stock`)
        ]);
        setProducts(Array.isArray(productData) ? productData : []);
        setInventoryHistory(Array.isArray(historyData) ? historyData : []);
        setLowStockProducts(Array.isArray(lowStockData) ? lowStockData : []);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function connectToBackend(e) {
  e.preventDefault();
  setError("");
  setLoading(true);

  try {
    console.log("FRONTEND USERNAME:", JSON.stringify(username));
console.log("FRONTEND PASSWORD LENGTH:", password.length);
console.log("FRONTEND PASSWORD EMPTY:", password.length === 0);
    const loginHeaders = {
  "Content-Type": "application/json",
  Authorization: "Basic " + btoa(username.trim() + ":" + password)
};

const user = await request(`${API_BASE_URL}/api/auth/me`, {
  headers: loginHeaders
});

    if (!user || !user.role) {
      throw new Error("Unable to identify user role.");
    }

const data = await request(PRODUCTS_API, {
  headers: loginHeaders
});
    setCurrentUser(user);
    setProducts(Array.isArray(data) ? data : []);
    setAuthenticated(true);
    setPage("Dashboard");
  } catch (err)  {
  console.error("LOGIN ERROR:", err);
  console.error("LOGIN USERNAME:", JSON.stringify(username));
  console.error("PASSWORD LENGTH:", password.length);
  setError(err.message || "Unable to connect to backend.");
} finally {
    setLoading(false);
  }
}
  useEffect(() => {
    if (!authenticated) return;
    if (page === "Dashboard") loadDashboard();
    else if (page === "Products") loadProducts();
    else if (page === "Distributors") loadDistributors("");
    else if (page === "Connections" && role === "DISTRIBUTOR") loadDistributorConnections();
    else if (page === "Retailers" && role === "ADMIN") loadRetailers("");
    else if (page === "Orders") {
      loadOrders();
      loadProducts(false);
      if (role === "ADMIN") loadRetailers("");
    } else if (page === "Inventory" && role !== "RETAILER") loadInventoryData();
  }, [authenticated, page, role]);

  function updateProductField(e) {
    setProductForm({ ...productForm, [e.target.name]: e.target.value });
  }

  function updateDistributorField(e) {
    setDistributorForm({ ...distributorForm, [e.target.name]: e.target.value });
  }

  function updateRetailerField(e) {
    setRetailerForm({ ...retailerForm, [e.target.name]: e.target.value });
  }

  async function saveProduct(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    const payload = {
      name: productForm.name.trim(),
      sku: productForm.sku.trim(),
      price: Number(productForm.price),
      stockQuantity: Number(productForm.stockQuantity),
      minimumStockLevel: Number(productForm.minimumStockLevel)
    };

    if (!payload.name || !payload.sku) {
      setError("Please enter product name and SKU.");
      return;
    }
    if (
      !Number.isFinite(payload.price) || payload.price < 0 ||
      !Number.isInteger(payload.stockQuantity) || payload.stockQuantity < 0 ||
      !Number.isInteger(payload.minimumStockLevel) || payload.minimumStockLevel < 0
    ) {
      setError("Enter valid price and stock quantities.");
      return;
    }

    try {
      await request(
        editingProductId !== null ? `${PRODUCTS_API}/${editingProductId}` : PRODUCTS_API,
        {
          method: editingProductId !== null ? "PUT" : "POST",
          body: JSON.stringify(payload)
        }
      );
      setProductForm(emptyProduct);
      setEditingProductId(null);
      setNotice("Product saved successfully.");
      await loadProducts(false);
    } catch (e) {
      setError(e.message);
    }
  }

  function editProduct(product) {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name ?? "",
      sku: product.sku ?? "",
      price: product.price ?? "",
      stockQuantity: product.stockQuantity ?? "",
      minimumStockLevel: product.minimumStockLevel ?? ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelProductEdit() {
    setEditingProductId(null);
    setProductForm(emptyProduct);
  }

  async function deleteProduct(id) {
    if (!window.confirm("Delete this product?")) return;
    setError("");
    setNotice("");
    try {
      await request(`${PRODUCTS_API}/${id}`, { method: "DELETE" });
      setNotice("Product deleted successfully.");
      await loadProducts(false);
    } catch (e) {
      setError(e.message);
    }
  }

  async function saveDistributor(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    const payload = {
      name: distributorForm.name.trim(),
      companyName: distributorForm.companyName.trim(),
      email: distributorForm.email.trim(),
      phone: distributorForm.phone.trim(),
      address: distributorForm.address.trim()
    };

    if (!payload.name || !payload.companyName || !payload.email) {
      setError("Please enter distributor name, company name and email.");
      return;
    }

    try {
      await request(
        editingDistributorId !== null
          ? `${DISTRIBUTORS_API}/${editingDistributorId}`
          : DISTRIBUTORS_API,
        {
          method: editingDistributorId !== null ? "PUT" : "POST",
          body: JSON.stringify(payload)
        }
      );
      setDistributorForm(emptyDistributor);
      setEditingDistributorId(null);
      setSearch("");
      setNotice("Distributor saved successfully.");
      await loadDistributors("");
    } catch (e) {
      setError(e.message);
    }
  }

  function editDistributor(distributor) {
    setEditingDistributorId(distributor.id);
    setDistributorForm({
      name: distributor.name ?? "",
      companyName: distributor.companyName ?? "",
      email: distributor.email ?? "",
      phone: distributor.phone ?? "",
      address: distributor.address ?? ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelDistributorEdit() {
    setEditingDistributorId(null);
    setDistributorForm(emptyDistributor);
  }

  async function deleteDistributor(id) {
    if (!window.confirm("Delete this distributor?")) return;
    setError("");
    setNotice("");
    try {
      await request(`${DISTRIBUTORS_API}/${id}`, { method: "DELETE" });
      setNotice("Distributor deleted successfully.");
      setSearch("");
      await loadDistributors("");
    } catch (e) {
      setError(e.message);
    }
  }

  async function saveRetailer(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    const payload = {
      name: retailerForm.name.trim(),
      ownerName: retailerForm.ownerName.trim(),
      phone: retailerForm.phone.trim(),
      email: retailerForm.email.trim(),
      address: retailerForm.address.trim()
    };

    if (
      !payload.name || !payload.ownerName || !payload.address ||
      !/^[0-9]{10}$/.test(payload.phone)
    ) {
      setError("Enter retailer name, owner name, address and a valid 10-digit phone number.");
      return;
    }

    try {
      await request(
        editingRetailerId !== null
          ? `${RETAILERS_API}/${editingRetailerId}`
          : RETAILERS_API,
        {
          method: editingRetailerId !== null ? "PUT" : "POST",
          body: JSON.stringify(payload)
        }
      );
      setRetailerForm(emptyRetailer);
      setEditingRetailerId(null);
      setSearch("");
      setNotice("Retailer saved successfully.");
      await loadRetailers("");
    } catch (e) {
      setError(e.message);
    }
  }

  function editRetailer(retailer) {
    setEditingRetailerId(retailer.id);
    setRetailerForm({
      name: retailer.name ?? "",
      ownerName: retailer.ownerName ?? "",
      phone: retailer.phone ?? "",
      email: retailer.email ?? "",
      address: retailer.address ?? ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelRetailerEdit() {
    setEditingRetailerId(null);
    setRetailerForm(emptyRetailer);
  }

  async function deleteRetailer(id) {
    if (!window.confirm("Delete this retailer?")) return;
    setError("");
    setNotice("");
    try {
      await request(`${RETAILERS_API}/${id}`, { method: "DELETE" });
      setNotice("Retailer deleted successfully.");
      setSearch("");
      await loadRetailers("");
    } catch (e) {
      setError(e.message);
    }
  }

  function updateOrderItem(index, field, value) {
    setOrderForm((previous) => ({
      ...previous,
      items: previous.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  }

  function addOrderItem() {
    setOrderForm((previous) => ({
      ...previous,
      items: [...previous.items, { ...emptyOrderItem }]
    }));
  }

  function removeOrderItem(index) {
    setOrderForm((previous) => ({
      ...previous,
      items: previous.items.filter((_, i) => i !== index)
    }));
  }

  async function createOrder(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    const payload = {
      retailerId: isRetailer ? Number(currentUser?.accountId) : Number(orderForm.retailerId),
      items: orderForm.items.map((item) => ({
        productId: Number(item.productId),
        quantity: Number(item.quantity)
      }))
    };

    if (!payload.retailerId) {
      setError("Please select a retailer.");
      return;
    }
    if (
      payload.items.length === 0 ||
      payload.items.some((item) =>
        !Number.isInteger(item.productId) || item.productId <= 0 ||
        !Number.isInteger(item.quantity) || item.quantity <= 0
      )
    ) {
      setError("Select a product and enter a valid quantity for every order item.");
      return;
    }

    try {
      await request(ORDERS_API, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      setOrderForm({
        retailerId: "",
        items: [{ ...emptyOrderItem }]
      });
      setNotice("Order created successfully.");
      await loadOrders();
    } catch (e) {
      setError(e.message);
    }
  }

  async function updateOrderStatus(id, status) {
    setError("");
    setNotice("");
    try {
      await request(
        `${ORDERS_API}/${id}/status?status=${encodeURIComponent(status)}`,
        { method: "PATCH" }
      );
      setNotice(`Order #${id} status updated to ${status}.`);
      await loadOrders();
    } catch (e) {
      setError(e.message);
      await loadOrders();
    }
  }

  async function adjustInventory(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    const payload = {
      productId: Number(inventoryForm.productId),
      quantity: Number(inventoryForm.quantity),
      transactionType: inventoryForm.transactionType,
      note: inventoryForm.note.trim()
    };

    if (
      !Number.isInteger(payload.productId) || payload.productId <= 0 ||
      !Number.isInteger(payload.quantity) || payload.quantity <= 0
    ) {
      setError("Please select a product and enter a valid whole quantity.");
      return;
    }

    try {
      await request(`${INVENTORY_API}/adjust`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      setInventoryForm(emptyInventoryForm);
      setNotice(
        payload.transactionType === "STOCK_IN"
          ? "Stock added successfully."
          : "Stock removed successfully."
      );
      await loadInventoryData();
    } catch (e) {
      setError(e.message);
    }
  }

  function openPage(nextPage) {
    setPage(nextPage);
    setSearch("");
    setError("");
    setNotice("");
  }

  const filteredProducts = products.filter((product) =>
    `${product.name ?? ""} ${product.sku ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredOrders = orders.filter((order) =>
    `${order.id ?? ""} ${order.retailerName ?? ""} ${order.status ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalUnits = products.reduce(
    (sum, product) => sum + Number(product.stockQuantity || 0), 0
  );

  const lowStockCount = products.filter(
    (product) => Number(product.stockQuantity) <= Number(product.minimumStockLevel)
  ).length;

  const stockValue = products.reduce(
    (sum, product) =>
      sum + Number(product.price || 0) * Number(product.stockQuantity || 0), 0
  );

  const topStockProducts = [...products]
    .sort((a, b) => Number(b.stockQuantity || 0) - Number(a.stockQuantity || 0))
    .slice(0, 5);

  const maxStock = Math.max(
    1, ...topStockProducts.map((product) => Number(product.stockQuantity || 0))
  );

  const healthyProducts = Math.max(0, products.length - lowStockCount);
  const healthyPercentage = products.length
    ? Math.round((healthyProducts / products.length) * 100)
    : 100;

  const navItems = isAdmin
    ? [["Dashboard", "▦"], ["Products", "▣"], ["Inventory", "▤"], ["Distributors", "♙"], ["Retailers", "♧"], ["Orders", "⇄"]]
    : isDistributor
      ? [["Dashboard", "▦"], ["Products", "▣"], ["Inventory", "▤"], ["Connections", "⇄"], ["Orders", "⇄"]]
      : [["Dashboard", "▦"], ["Products", "▣"], ["Distributors", "♙"], ["Orders", "⇄"]];

  const pageTitles = {
    Dashboard: ["Dashboard Overview", "Your business at a glance"],
    Products: ["Product Management", "Manage your products and stock details"],
    Inventory: ["Inventory Management", "Track stock movements and inventory health"],
    Distributors: ["Distributor Management", "Manage your distributor network"],
    Retailers: ["Retailer Management", "Manage retailer relationships"],
    Connections: ["Retailer Connections", "Review incoming requests and manage connected retailers"],
    Orders: ["Order Management", "Monitor your business orders"]
  };

  function refreshCurrentPage() {
    setNotice("");
    if (page === "Dashboard") loadDashboard();
    else if (page === "Distributors") loadDistributors(search);
    else if (page === "Connections" && isDistributor) loadDistributorConnections();
    else if (page === "Retailers") loadRetailers(search);
    else if (page === "Orders") {
      loadOrders();
      loadProducts(false);
      if (role === "ADMIN") loadRetailers("");
    } else if (page === "Inventory" && role !== "RETAILER") loadInventoryData();
    else loadProducts();
  }

  if (!authenticated && showLanding) {
    return (
      <LandingPage
        onGetStarted={() => {
          setError("");
          setShowLanding(false);
        }}
      />
    );
  }
if (!authenticated) {
  return (
    <main className="login-shell">
      <div className="login-decoration login-decoration-one" />
      <div className="login-decoration login-decoration-two" />

      <form className="login-card" onSubmit={connectToBackend}>
        <div className="login-brand">
          <span className="brand-mark">
            <TradeBridgeLogo />
          </span>
          <span>TradeBridge</span>
        </div>

        <div className="login-icon">↗</div>
        <p className="eyebrow">BUSINESS MANAGEMENT PLATFORM</p>
        <h1>Welcome back</h1>
        <p className="login-subtitle">
          Sign in to access your business workspace.
        </p>

        <label htmlFor="api-username">API Username</label>
        <input
          id="api-username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          required
        />

        <label htmlFor="api-password">API Password</label>
        <input
          id="api-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />

        {error && <p className="error-message">{error}</p>}

        <button
          className="primary-button login-button"
          type="submit"
          disabled={loading}
        >
          {loading ? "Connecting..." : "Sign in to workspace →"}
        </button>

        <button
          type="button"
          className="secondary-button"
          style={{ width: "100%", marginTop: "12px" }}
          onClick={() => {
            setError("");
            setShowLanding(true);
          }}
        >
          ← Back to Home
        </button>

        <small>Your credentials are not saved in the source code.</small>
      </form>
    </main>
  );
}
return (
<main className="app-shell">
  <aside className="sidebar">
    <div className="brand">
      <span className="brand-mark">
        <TradeBridgeLogo />
      </span>
      <span className="brand-name">TradeBridge</span>
    </div>

    <div className="workspace-label">WORKSPACE</div>

    <nav className="sidebar-nav">
      {navItems.map(([label, symbol]) => (
        <button
          key={label}
          type="button"
          className={`nav-item ${page === label ? "active" : ""}`}
          onClick={() => openPage(label)}
        >
          <span>{symbol}</span>
          <span>{label}</span>
        </button>
      ))}
    </nav>

    <div className="sidebar-spacer" />

    <div className="sidebar-help">
      <div className="help-icon">✦</div>
      <strong>Business workspace</strong>
      <p>Your operations, connected in one place.</p>
    </div>
    <div className="sidebar-footer">
      <span className="online-dot" /> System connected
    </div>
  </aside>

      <section className="main-content">
        <header className="topbar">
          <div className="page-heading">
            <div className="breadcrumb">
              WORKSPACE <span>/</span> {page.toUpperCase()}
            </div>
            <h1>{(pageTitles[page] || pageTitles.Dashboard)[0]}</h1>
            <p>{(pageTitles[page] || pageTitles.Dashboard)[1]}</p>
          </div>

          <div className="topbar-actions">
            <span className="connection-label">
              <span className="online-dot" /> {role} · {currentUser?.username || username}
            </span>
            <button className="secondary-button" onClick={() => { setAuthenticated(false); setCurrentUser(null); setPassword(""); setPage("Dashboard"); setShowLanding(false); }} type="button">Sign out</button>
            <button
              className="secondary-button refresh-button"
              onClick={refreshCurrentPage}
              disabled={loading}
            >
              <span>↻</span> {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </header>

        {error && <div className="error-banner" role="alert">{error}</div>}
        {notice && <div className="success-banner" role="status">{notice}</div>}

        {page === "Dashboard" && (
          <div className="dashboard-content">
            <section
              className="welcome-strip"
              style={{
                position: "relative",
                overflow: "hidden",
                minHeight: "190px",
                padding: "30px 34px",
                borderRadius: "18px",
                background: "linear-gradient(115deg, #102c49 0%, #1c4569 62%, #315c7d 100%)",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "24px",
                boxShadow: "0 16px 35px rgba(16,44,73,.16)"
              }}
            >
              <div style={{ position: "relative", zIndex: 2, maxWidth: "620px" }}>
                <span className="eyebrow" style={{ color: "#e5c27c", letterSpacing: "2.5px", fontWeight: 800 }}>
                  TRADEBRIDGE BUSINESS INTELLIGENCE
                </span>
                <h2 style={{ color: "#ffffff", fontSize: "clamp(25px, 3vw, 36px)", fontWeight: 800, letterSpacing: "-1px", margin: "13px 0 9px" }}>
                  Welcome to your workspace.
                </h2>
                <p style={{ color: "rgba(255,255,255,.72)", fontSize: "13px", lineHeight: 1.8, margin: 0 }}>
                  {isRetailer ? "Explore available products and follow your order progress from one connected workspace." : isDistributor ? "Manage your product catalogue, stock availability and incoming orders." : "Monitor your products, inventory and business operations from one connected dashboard."}
                </p>
                <div style={{ display: "flex", gap: "10px", marginTop: "22px", flexWrap: "wrap" }}>
                  <button
                    className="primary-button"
                    onClick={() => openPage("Products")}
                    style={{ background: "#d6ad61", color: "#172f49", border: "none", fontWeight: 800 }}
                  >
                    Explore products →
                  </button>
                  <button
                    className="secondary-button"
                    onClick={() => openPage("Inventory")}
                    style={{ background: "rgba(255,255,255,.1)", color: "#ffffff", border: "1px solid rgba(255,255,255,.3)" }}
                  >
                    Manage inventory
                  </button>
                </div>
              </div>

              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  right: "7%",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "210px",
                  height: "210px",
                  border: "1px solid rgba(225,192,125,.25)",
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center"
                }}
              >
                <div style={{ width: "160px", height: "160px", border: "1px dashed rgba(225,192,125,.4)", borderRadius: "50%", display: "grid", placeItems: "center" }}>
                  <div style={{ width: "105px", height: "105px", borderRadius: "28px", background: "linear-gradient(145deg,#d8b66f,#b98b3d)", display: "grid", placeItems: "center", color: "#173450", fontSize: "39px", fontWeight: 900, boxShadow: "0 14px 30px rgba(0,0,0,.18)", padding: "18px" }}>
                    <TradeBridgeLogo />
                  </div>
                </div>
              </div>
            </section>

            <section className="metrics-grid">
              <MetricCard icon="▣" label="Total Products" value={products.length} detail="Products in your catalogue" tone="blue" />
              <MetricCard icon="▤" label="Units in Stock" value={totalUnits.toLocaleString("en-IN")} detail="Total available inventory" tone="teal" />
              <MetricCard icon="⚑" label="Low Stock Alerts" value={lowStockCount} detail="Products needing attention" tone="orange" />
              <MetricCard icon="₹" label="Inventory Value" value={money(stockValue)} detail="Based on current product prices" tone="purple" />
            </section>

            <section className="dashboard-grid">
              <article className="content-card stock-chart-card">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">INVENTORY PERFORMANCE</span>
                    <h3>Stock overview</h3>
                    <p>Your top five products by available stock.</p>
                  </div>
                  <button className="text-link" onClick={() => openPage("Inventory")}>
                    View inventory →
                  </button>
                </div>

                {topStockProducts.length === 0 ? (
                  <div className="empty-dashboard">No product data available yet.</div>
                ) : (
                  <StockLineChart products={topStockProducts} maxStock={maxStock} />
                )}

                <div className="chart-footnote">
                  <span className="legend-dot" />
                  Available units across selected products
                </div>
              </article>

              <article className="content-card stock-health-card">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">INVENTORY CONDITION</span>
                    <h3>Stock health</h3>
                    <p>Current product stock status.</p>
                  </div>
                  <span className="health-icon">◈</span>
                </div>

                <div className="health-visual">
                  <div
                    className="health-ring"
                    style={{
                      background: `conic-gradient(#c49b50 0deg ${healthyPercentage * 3.6}deg, #e7eaf0 ${healthyPercentage * 3.6}deg 360deg)`
                    }}
                  >
                    <div className="health-ring-inner">
                      <strong>{healthyPercentage}%</strong>
                      <span>Healthy</span>
                    </div>
                  </div>
                </div>

                <div className="health-legend">
                  <div>
                    <span className="legend-dot healthy-dot" />
                    Healthy stock
                    <strong>{healthyProducts}</strong>
                  </div>
                  <div>
                    <span className="legend-dot alert-dot" />
                    Low stock
                    <strong>{lowStockCount}</strong>
                  </div>
                </div>
              </article>
            </section>

            <section className="dashboard-grid lower-dashboard-grid">
              <article className="content-card">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">ACTION REQUIRED</span>
                    <h3>Low stock alerts</h3>
                    <p>Products at or below their minimum stock level.</p>
                  </div>
                  <button className="text-link" onClick={() => openPage("Inventory")}>View all →</button>
                </div>

                {lowStockProducts.length === 0 ? (
                  <div className="all-good-state">
                    <span>✓</span>
                    <div>
                      <strong>Everything looks good</strong>
                      <p>No low-stock products need attention.</p>
                    </div>
                  </div>
                ) : (
                  <div className="alert-list">
                    {lowStockProducts.slice(0, 5).map((product) => (
                      <div className="alert-item" key={product.id}>
                        <div className="alert-product-icon">▣</div>
                        <div className="alert-product-info">
                          <strong>{product.name}</strong>
                          <span>{product.sku}</span>
                        </div>
                        <div className="alert-quantity">
                          <strong>{product.stockQuantity}</strong>
                          <span>of {product.minimumStockLevel} min.</span>
                        </div>
                        <span className="status low">Low stock</span>
                      </div>
                    ))}
                  </div>
                )}
              </article>

              <article className="content-card activity-card">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">BUSINESS ACTIVITY</span>
                    <h3>Recent activity</h3>
                    <p>Latest recorded inventory movements.</p>
                  </div>
                  <button className="text-link" onClick={() => openPage("Inventory")}>View all →</button>
                </div>

                {inventoryHistory.length === 0 ? (
                  <div className="empty-dashboard">No inventory activity recorded yet.</div>
                ) : (
                  <div className="activity-list">
                    {inventoryHistory.slice(0, 5).map((item) => (
                      <div className="activity-item" key={item.id}>
                        <span className={`activity-icon ${item.transactionType === "STOCK_IN" ? "activity-in" : "activity-out"}`}>
                          {item.transactionType === "STOCK_IN" ? "↓" : "↑"}
                        </span>
                        <div className="activity-info">
                          <strong>{item.productName || "Product"}</strong>
                          <span>{dateLabel(item.createdAt)}</span>
                        </div>
                        <strong className={item.transactionType === "STOCK_IN" ? "positive-change" : "negative-change"}>
                          {item.quantityChanged > 0 ? "+" : ""}
                          {item.quantityChanged}
                        </strong>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            </section>

            <section className="quick-actions">
              <div>
                <span className="eyebrow">WORKSPACE SHORTCUTS</span>
                <h3>Quick actions</h3>
                <p>Access your everyday business operations.</p>
              </div>
              <button className="quick-action-button" onClick={() => openPage("Products")}><span>＋</span> Manage products</button>
              {!isRetailer && <button className="quick-action-button" onClick={() => openPage("Inventory")}><span>↕</span> Update inventory</button>}
              <button className="quick-action-button" onClick={() => openPage("Distributors")}><span>♙</span> Manage distributors</button>
              {isAdmin && <button className="quick-action-button" onClick={() => openPage("Retailers")}><span>♧</span> Manage retailers</button>}
              <button className="quick-action-button" onClick={() => openPage("Orders")}><span>⇄</span> Manage orders</button>
            </section>
          </div>
        )}

        {page === "Products" && (
          <>
            <section className="metrics-grid compact-metrics">
              <MetricCard icon="▣" label="Total Products" value={products.length} detail="In product catalogue" tone="blue" />
              <MetricCard icon="▤" label="Units in Stock" value={totalUnits.toLocaleString("en-IN")} detail="Across all products" tone="teal" />
              <MetricCard icon="⚑" label="Low Stock Items" value={lowStockCount} detail="Need stock attention" tone="orange" />
            </section>

            {!isRetailer && <section className="content-card form-card">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">PRODUCT CATALOGUE</span>
                  <h3>{editingProductId !== null ? "Edit product" : "Add a product"}</h3>
                  <p>Enter product information below.</p>
                </div>
              </div>
              <form className="form-grid" onSubmit={saveProduct}>
                <input name="name" placeholder="Product name" value={productForm.name} onChange={updateProductField} required />
                <input name="sku" placeholder="SKU" value={productForm.sku} onChange={updateProductField} required />
                <input name="price" type="number" min="0" step="0.01" placeholder="Price (₹)" value={productForm.price} onChange={updateProductField} required />
                <input name="stockQuantity" type="number" min="0" step="1" placeholder="Stock quantity" value={productForm.stockQuantity} onChange={updateProductField} required />
                <input name="minimumStockLevel" type="number" min="0" step="1" placeholder="Minimum stock" value={productForm.minimumStockLevel} onChange={updateProductField} required />
                <div className="form-actions">
                  <button className="primary-button" type="submit">{editingProductId !== null ? "Save changes" : "+ Add product"}</button>
                  {editingProductId !== null && <button className="secondary-button" type="button" onClick={cancelProductEdit}>Cancel</button>}
                </div>
              </form>
            </section>}

            <section className="content-card table-card">
              <div className="section-heading table-section-heading">
                <div>
                  <span className="eyebrow">YOUR CATALOGUE</span>
                  <h3>All products <span className="count-pill">{products.length}</span></h3>
                  <p>Product information and availability.</p>
                </div>
                <input className="search-input" placeholder="Search name or SKU..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              {loading ? <p className="loading-text">Loading products...</p> : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Product</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th>{!isRetailer && <th>Actions</th>}</tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((product) => (
                        <tr key={product.id}>
                          <td><strong className="table-primary-text">{product.name}</strong></td>
                          <td><span className="sku-text">{product.sku}</span></td>
                          <td>{money(product.price)}</td>
                          <td>{product.stockQuantity}</td>
                          <td>
                            <span className={Number(product.stockQuantity) <= Number(product.minimumStockLevel) ? "status low" : "status in-stock"}>
                              {Number(product.stockQuantity) <= Number(product.minimumStockLevel) ? "Low Stock" : "In Stock"}
                            </span>
                          </td>
                          {!isRetailer && <td className="actions">
                            <button className="edit-button" onClick={() => editProduct(product)}>Edit</button>
                            <button className="delete-button" onClick={() => deleteProduct(product.id)}>Delete</button>
                          </td>}
                        </tr>
                      ))}
                      {filteredProducts.length === 0 && <tr><td colSpan={isRetailer ? 5 : 6} className="empty-state">{search ? "No matching products found." : "No products yet."}</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {!isRetailer && page === "Inventory" && (
          <>
            <section className="metrics-grid compact-metrics">
              <MetricCard icon="▣" label="Total Products" value={products.length} detail="Tracked products" tone="blue" />
              <MetricCard icon="▤" label="Units in Stock" value={totalUnits.toLocaleString("en-IN")} detail="Available inventory" tone="teal" />
              <MetricCard icon="⚑" label="Low Stock Items" value={lowStockProducts.length} detail="Need attention" tone="orange" />
              <MetricCard icon="↕" label="Transactions" value={inventoryHistory.length} detail="Recorded movements" tone="purple" />
            </section>

            <section className="content-card form-card">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">INVENTORY CONTROL</span>
                  <h3>Stock adjustment</h3>
                  <p>Record stock received or stock issued.</p>
                </div>
              </div>
              <form className="form-grid" onSubmit={adjustInventory}>
                <select value={inventoryForm.productId} onChange={(e) => setInventoryForm({ ...inventoryForm, productId: e.target.value })} required>
                  <option value="">Select product</option>
                  {products.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.sku}) — Stock: {product.stockQuantity}</option>)}
                </select>
                <select value={inventoryForm.transactionType} onChange={(e) => setInventoryForm({ ...inventoryForm, transactionType: e.target.value })}>
                  <option value="STOCK_IN">Stock In</option>
                  <option value="STOCK_OUT">Stock Out</option>
                </select>
                <input type="number" min="1" step="1" placeholder="Quantity" value={inventoryForm.quantity} onChange={(e) => setInventoryForm({ ...inventoryForm, quantity: e.target.value })} required />
                <input placeholder="Note (optional)" value={inventoryForm.note} onChange={(e) => setInventoryForm({ ...inventoryForm, note: e.target.value })} />
                <div className="form-actions"><button className="primary-button" type="submit">Update stock</button></div>
              </form>
            </section>

            <section className="content-card table-card">
              <div className="section-heading">
                <div><span className="eyebrow">LIVE INVENTORY</span><h3>Current stock</h3><p>Available stock across your products.</p></div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Product</th><th>SKU</th><th>Current stock</th><th>Minimum stock</th><th>Status</th></tr></thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td><strong className="table-primary-text">{product.name}</strong></td>
                        <td>{product.sku}</td>
                        <td>{product.stockQuantity}</td>
                        <td>{product.minimumStockLevel}</td>
                        <td><span className={Number(product.stockQuantity) <= Number(product.minimumStockLevel) ? "status low" : "status in-stock"}>{Number(product.stockQuantity) <= Number(product.minimumStockLevel) ? "Low Stock" : "In Stock"}</span></td>
                      </tr>
                    ))}
                    {products.length === 0 && <tr><td colSpan="5" className="empty-state">No products available.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="content-card table-card">
              <div className="section-heading">
                <div><span className="eyebrow">ATTENTION REQUIRED</span><h3>Low stock products</h3><p>Products at or below their minimum level.</p></div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Product</th><th>SKU</th><th>Available stock</th><th>Minimum required</th></tr></thead>
                  <tbody>
                    {lowStockProducts.map((product) => (
                      <tr key={product.id}><td>{product.name}</td><td>{product.sku}</td><td>{product.stockQuantity}</td><td>{product.minimumStockLevel}</td></tr>
                    ))}
                    {lowStockProducts.length === 0 && <tr><td colSpan="4" className="empty-state">No low-stock products.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="content-card table-card">
              <div className="section-heading">
                <div><span className="eyebrow">AUDIT TRAIL</span><h3>Transaction history</h3><p>Recent inventory movements recorded in the system.</p></div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Date</th><th>Product</th><th>SKU</th><th>Previous</th><th>Change</th><th>New stock</th><th>Type</th><th>Note</th></tr></thead>
                  <tbody>
                    {inventoryHistory.map((item) => (
                      <tr key={item.id}>
                        <td>{dateLabel(item.createdAt)}</td>
                        <td>{item.productName}</td>
                        <td>{item.sku}</td>
                        <td>{item.previousStock}</td>
                        <td>{item.quantityChanged > 0 ? `+${item.quantityChanged}` : item.quantityChanged}</td>
                        <td>{item.newStock}</td>
                        <td><span className={item.transactionType === "STOCK_IN" ? "status in-stock" : "status low"}>{item.transactionType}</span></td>
                        <td>{item.note || "—"}</td>
                      </tr>
                    ))}
                    {inventoryHistory.length === 0 && <tr><td colSpan="8" className="empty-state">No inventory transactions yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {page === "Distributors" && (
          <>
            <section className="metrics-grid compact-metrics">
              <MetricCard icon="♙" label="Total Distributors" value={distributors.length} detail="Registered partners" tone="blue" />
            </section>

            {isAdmin && <section className="content-card form-card">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">PARTNER NETWORK</span>
                  <h3>{editingDistributorId !== null ? "Edit distributor" : "Add a distributor"}</h3>
                  <p>Keep your distributor contact details up to date.</p>
                </div>
              </div>
              <form className="form-grid" onSubmit={saveDistributor}>
                <input name="name" placeholder="Distributor name" value={distributorForm.name} onChange={updateDistributorField} required />
                <input name="companyName" placeholder="Company name" value={distributorForm.companyName} onChange={updateDistributorField} required />
                <input name="email" type="email" placeholder="Email address" value={distributorForm.email} onChange={updateDistributorField} required />
                <input name="phone" placeholder="Phone number" value={distributorForm.phone} onChange={updateDistributorField} />
                <input name="address" placeholder="Address" value={distributorForm.address} onChange={updateDistributorField} />
                <div className="form-actions">
                  <button className="primary-button" type="submit">{editingDistributorId !== null ? "Save changes" : "+ Add distributor"}</button>
                  {editingDistributorId !== null && <button className="secondary-button" type="button" onClick={cancelDistributorEdit}>Cancel</button>}
                </div>
              </form>
            </section>}

            <section className="content-card table-card">
              <div className="section-heading table-section-heading">
                <div>
                  <span className="eyebrow">YOUR NETWORK</span>
                  <h3>All distributors <span className="count-pill">{distributors.length}</span></h3>
                  <p>Registered distributor information.</p>
                </div>
                <div className="search-actions">
                  <input className="search-input" placeholder="Search distributors..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); loadDistributors(search); } }} />
                  <button className="secondary-button" onClick={() => loadDistributors(search)}>Search</button>
                </div>
              </div>
              {loading ? <p className="loading-text">Loading distributors...</p> : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Name</th><th>Company</th><th>Email</th><th>Phone</th><th>Address</th>{isRetailer && <><th>Connection</th><th>Action</th></>}{isAdmin && <th>Actions</th>}</tr></thead>
                    <tbody>
                      {distributors.map((distributor) => {
                        const connection = isRetailer ? connectionForDistributor(distributor.id) : null;
                        const connectionStatus = connection?.status || "NOT_CONNECTED";
                        const statusLabel = connectionStatus === "APPROVED" ? "Connected" : connectionStatus === "PENDING" ? "Request Pending" : connectionStatus === "REJECTED" ? "Rejected" : connectionStatus === "REMOVED" ? "Removed" : "Not connected";
                        return (
                          <tr key={distributor.id}>
                            <td><strong className="table-primary-text">{distributor.name}</strong></td>
                            <td>{distributor.companyName}</td>
                            <td>{distributor.email}</td>
                            <td>{distributor.phone || "—"}</td>
                            <td>{distributor.address || "—"}</td>
                            {isRetailer && <>
                              <td><span className={connectionStatus === "APPROVED" ? "status in-stock" : connectionStatus === "REJECTED" ? "status low" : "status"}>{statusLabel}</span></td>
                              <td>{connectionStatus === "APPROVED" ? <span className="status in-stock">Ready to order</span> : connectionStatus === "PENDING" ? <button className="secondary-button" type="button" disabled>Pending</button> : <button className="primary-button" type="button" onClick={() => sendConnectionRequest(distributor.id)}>Send Request</button>}</td>
                            </>}
                            {isAdmin && <td className="actions">
                              <button className="edit-button" onClick={() => editDistributor(distributor)}>Edit</button>
                              <button className="delete-button" onClick={() => deleteDistributor(distributor.id)}>Delete</button>
                            </td>}
                          </tr>
                        );
                      })}
                      {distributors.length === 0 && <tr><td colSpan={isAdmin ? 6 : isRetailer ? 7 : 5} className="empty-state">{search ? "No matching distributors found." : "No distributors yet."}</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {isDistributor && page === "Connections" && (
          <>
            <section className="metrics-grid compact-metrics">
              <MetricCard icon="◷" label="Pending Requests" value={incomingConnections.length} detail="Awaiting your decision" tone="orange" />
              <MetricCard icon="✓" label="Connected Retailers" value={connections.filter((item) => item.status === "APPROVED").length} detail="Approved business partners" tone="teal" />
              <MetricCard icon="↔" label="Total Requests" value={connections.length} detail="All connection records" tone="blue" />
            </section>

            <section className="content-card table-card">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">INCOMING PARTNERS</span>
                  <h3>Pending connection requests <span className="count-pill">{incomingConnections.length}</span></h3>
                  <p>Review retailer details and approve or reject their requests.</p>
                </div>
              </div>
              {loading ? <p className="loading-text">Loading connection requests...</p> : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Retailer</th><th>Owner</th><th>Phone</th><th>Email</th><th>Address</th><th>Requested</th><th>Actions</th></tr></thead>
                    <tbody>
                      {incomingConnections.map((connection) => {
                        const retailer = connection.retailer || {};
                        return (
                          <tr key={connection.id}>
                            <td><strong className="table-primary-text">{retailer.name || connection.retailerName || `Retailer #${retailer.id || connection.retailerId || "—"}`}</strong></td>
                            <td>{retailer.ownerName || connection.ownerName || "—"}</td>
                            <td>{retailer.phone || connection.phone || "—"}</td>
                            <td>{retailer.email || connection.email || "—"}</td>
                            <td>{retailer.address || connection.address || "—"}</td>
                            <td>{dateLabel(connection.requestedAt)}</td>
                            <td className="actions">
                              <button className="edit-button" type="button" onClick={() => approveConnection(connection.id)}>Approve</button>
                              <button className="delete-button" type="button" onClick={() => rejectConnection(connection.id)}>Reject</button>
                            </td>
                          </tr>
                        );
                      })}
                      {incomingConnections.length === 0 && <tr><td colSpan="7" className="empty-state">No pending connection requests.</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="content-card table-card">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">APPROVED PARTNERS</span>
                  <h3>Connected retailers <span className="count-pill">{connections.filter((item) => item.status === "APPROVED").length}</span></h3>
                  <p>Retailers who are approved to place orders with your business.</p>
                </div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Retailer</th><th>Owner</th><th>Phone</th><th>Email</th><th>Address</th><th>Connected</th><th>Action</th></tr></thead>
                  <tbody>
                    {connections.filter((item) => item.status === "APPROVED").map((connection) => {
                      const retailer = connection.retailer || {};
                      return (
                        <tr key={connection.id}>
                          <td><strong className="table-primary-text">{retailer.name || connection.retailerName || `Retailer #${retailer.id || connection.retailerId || "—"}`}</strong></td>
                          <td>{retailer.ownerName || connection.ownerName || "—"}</td>
                          <td>{retailer.phone || connection.phone || "—"}</td>
                          <td>{retailer.email || connection.email || "—"}</td>
                          <td>{retailer.address || connection.address || "—"}</td>
                          <td>{dateLabel(connection.updatedAt || connection.requestedAt)}</td>
                          <td><button className="delete-button" type="button" onClick={() => removeRetailerConnection(connection.id)}>Remove</button></td>
                        </tr>
                      );
                    })}
                    {connections.filter((item) => item.status === "APPROVED").length === 0 && <tr><td colSpan="7" className="empty-state">No retailers connected yet. Approve a pending request to build your network.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {isAdmin && page === "Retailers" && (
          <>
            <section className="metrics-grid compact-metrics">
              <MetricCard icon="♧" label="Total Retailers" value={retailers.length} detail="Registered retail partners" tone="blue" />
            </section>

            <section className="content-card form-card">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">RETAIL PARTNER NETWORK</span>
                  <h3>{editingRetailerId !== null ? "Edit retailer" : "Register a retailer"}</h3>
                  <p>Maintain retailer and owner contact information.</p>
                </div>
              </div>
              <form className="form-grid" onSubmit={saveRetailer}>
                <input name="name" placeholder="Retailer / Shop name" value={retailerForm.name} onChange={updateRetailerField} required />
                <input name="ownerName" placeholder="Owner name" value={retailerForm.ownerName} onChange={updateRetailerField} required />
                <input name="phone" type="tel" inputMode="numeric" maxLength="10" pattern="[0-9]{10}" placeholder="10-digit phone number" value={retailerForm.phone} onChange={updateRetailerField} required />
                <input name="email" type="email" placeholder="Email address (optional)" value={retailerForm.email} onChange={updateRetailerField} />
                <input name="address" placeholder="Retailer address" value={retailerForm.address} onChange={updateRetailerField} required />
                <div className="form-actions">
                  <button className="primary-button" type="submit">{editingRetailerId !== null ? "Save changes" : "+ Register retailer"}</button>
                  {editingRetailerId !== null && <button className="secondary-button" type="button" onClick={cancelRetailerEdit}>Cancel</button>}
                </div>
              </form>
            </section>

            <section className="content-card table-card">
              <div className="section-heading table-section-heading">
                <div>
                  <span className="eyebrow">YOUR RETAIL NETWORK</span>
                  <h3>All retailers <span className="count-pill">{retailers.length}</span></h3>
                  <p>Registered retailer and owner details.</p>
                </div>
                <div className="search-actions">
                  <input
                    className="search-input"
                    placeholder="Search retailer name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        loadRetailers(search);
                      }
                    }}
                  />
                  <button className="secondary-button" onClick={() => loadRetailers(search)}>Search</button>
                </div>
              </div>
              {loading ? <p className="loading-text">Loading retailers...</p> : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Retailer</th><th>Owner</th><th>Phone</th><th>Email</th><th>Address</th>{isAdmin && <th>Actions</th>}</tr>
                    </thead>
                    <tbody>
                      {retailers.map((retailer) => (
                        <tr key={retailer.id}>
                          <td><strong className="table-primary-text">{retailer.name}</strong></td>
                          <td>{retailer.ownerName}</td>
                          <td>{retailer.phone}</td>
                          <td>{retailer.email || "—"}</td>
                          <td>{retailer.address}</td>
                          <td className="actions">
                            <button className="edit-button" onClick={() => editRetailer(retailer)}>Edit</button>
                            <button className="delete-button" onClick={() => deleteRetailer(retailer.id)}>Delete</button>
                          </td>
                        </tr>
                      ))}
                      {retailers.length === 0 && (
                        <tr><td colSpan="6" className="empty-state">{search ? "No matching retailers found." : "No retailers registered yet."}</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {page === "Orders" && (
          <>
            <section className="metrics-grid compact-metrics">
              <MetricCard icon="⇄" label="Total Orders" value={orderSummary.totalOrders ?? 0} detail="Orders recorded" tone="blue" />
              <MetricCard icon="◷" label="Pending Orders" value={orderSummary.pendingOrders ?? 0} detail="Awaiting confirmation" tone="orange" />
              <MetricCard icon="✓" label="Delivered Orders" value={orderSummary.deliveredOrders ?? 0} detail="Successfully delivered" tone="teal" />
              <MetricCard icon="₹" label="Total Sales" value={money(orderSummary.totalSales)} detail="Value of recorded orders" tone="purple" />
            </section>

            {!isDistributor && <section className="content-card form-card">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">ORDER PROCESSING</span>
                  <h3>Create a new order</h3>
                  <p>{isRetailer ? "Add products and quantities to place your order." : "Select a retailer and add one or more products."}</p>
                </div>
              </div>
              <form className="form-grid" onSubmit={createOrder}>
                {!isRetailer && <select
                  value={orderForm.retailerId}
                  onChange={(e) => setOrderForm({ ...orderForm, retailerId: e.target.value })}
                  required
                >
                  <option value="">Select retailer</option>
                  {retailers.map((retailer) => (
                    <option key={retailer.id} value={retailer.id}>
                      {retailer.name} — {retailer.ownerName}
                    </option>
                  ))}
                </select>}

                <div className="form-actions">
                  <span className="eyebrow">ORDER ITEMS</span>
                  <button className="secondary-button" type="button" onClick={addOrderItem}>+ Add another product</button>
                </div>

                {orderForm.items.map((item, index) => (
                  <div className="form-grid" key={index}>
                    <select
                      value={item.productId}
                      onChange={(e) => updateOrderItem(index, "productId", e.target.value)}
                      required
                    >
                      <option value="">Select product</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} ({product.sku}) — {money(product.price)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      placeholder="Quantity"
                      value={item.quantity}
                      onChange={(e) => updateOrderItem(index, "quantity", e.target.value)}
                      required
                    />
                    {orderForm.items.length > 1 && (
                      <div className="form-actions">
                        <button className="delete-button" type="button" onClick={() => removeOrderItem(index)}>Remove item</button>
                      </div>
                    )}
                  </div>
                ))}

                <div className="form-actions">
                  <button className="primary-button" type="submit">+ Create order</button>
                </div>
                {isAdmin && retailers.length === 0 && <p className="loading-text">Register a retailer before creating an order.</p>}
                {products.length === 0 && <p className="loading-text">Add products before creating an order.</p>}
              </form>
            </section>}

            <section className="content-card">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">ORDER STATUS OVERVIEW</span>
                  <h3>Order distribution</h3>
                  <p>Current status of all recorded orders.</p>
                </div>
              </div>
              <div className="metrics-grid compact-metrics">
                <MetricCard icon="◷" label="Pending" value={orderSummary.pendingOrders ?? 0} detail="Awaiting confirmation" tone="orange" />
                <MetricCard icon="✓" label="Confirmed" value={orderSummary.confirmedOrders ?? 0} detail="Approved orders" tone="blue" />
                <MetricCard icon="↻" label="Processing" value={orderSummary.processingOrders ?? 0} detail="Being prepared" tone="teal" />
                <MetricCard icon="➜" label="Shipped" value={orderSummary.shippedOrders ?? 0} detail="On the way" tone="purple" />
              </div>
            </section>

            <section className="content-card table-card">
              <div className="section-heading table-section-heading">
                <div>
                  <span className="eyebrow">ORDER REGISTER</span>
                  <h3>All orders <span className="count-pill">{orders.length}</span></h3>
                  <p>View orders and manage their delivery status.</p>
                </div>
                <input
                  className="search-input"
                  placeholder="Search order, retailer or status..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              {loading ? <p className="loading-text">Loading orders...</p> : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Order ID</th><th>Retailer</th><th>Order date</th>
                        <th>Items</th><th>Total amount</th><th>Status</th>{!isRetailer && <th>Update status</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((order) => (
                        <tr key={order.id}>
                          <td><strong className="table-primary-text">#{order.id}</strong></td>
                          <td>{order.retailerName || `Retailer #${order.retailerId}`}</td>
                          <td>{dateLabel(order.orderDate)}</td>
                          <td>
                            {order.items?.length || 0} item(s)
                            <div className="sku-text">
                              {order.items?.map((item) => `${item.productName} × ${item.quantity}`).join(", ")}
                            </div>
                          </td>
                          <td><strong>{money(order.totalAmount)}</strong></td>
                          <td><span className={statusClass(order.status)}>{order.status}</span></td>
                          {!isRetailer && <td>
                            <select
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                            >
                              {orderStatuses.map((status) => (
                                <option key={status} value={status}>{status}</option>
                              ))}
                            </select>
                          </td>}
                        </tr>
                      ))}
                      {filteredOrders.length === 0 && (
                        <tr>
                          <td colSpan={isRetailer ? 6 : 7} className="empty-state">
                            {search ? "No matching orders found." : "No orders have been created yet."}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        <footer className="footer-note">
          <span>TradeBridge</span> · Distributor-Retailer Management System
          <span className="footer-right">Business operations, simplified.</span>
        </footer>
      </section>
    </main>
);
}