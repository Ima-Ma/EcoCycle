import React, { useEffect, useState } from "react";
import { db } from "../firebase/firebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import { FaEye } from "react-icons/fa";

const SellerProducts = () => {
  const [products, setProducts] = useState([]);
  const [filterCategory, setFilterCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null); 

  const categories = ["All", "Rubber", "plastic", "wood", "Steel", "paper"];

  const fetchProducts = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "SellerProduct"));
      const data = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Filtered products by category + search
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      filterCategory === "All" || product.category === filterCategory;

    const matchesSearch =
      product.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(product.price).includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="container py-4">
      <h2 className="mb-4 text-center">Seller Products</h2>

      {/* Category Chip Bar */}
      <div className="d-flex flex-wrap gap-2 justify-content-center mb-3">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`btn ${
              filterCategory === cat ? "btn-primary" : "btn-outline-light"
            } btn-sm`}
            onClick={() => setFilterCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="mb-3 d-flex justify-content-center">
        <input
          type="text"
          className="form-control w-50"
          placeholder="Search by Title, Description, or Price..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Products Table */}
      <div className="table-responsive">
        <table className="table table-dark table-striped table-hover text-white text-center align-middle">
          <thead>
            <tr>
              <th>S.no</th>
              <th>Category</th>
              <th>Title</th>
              <th>Description</th>
              <th>Price</th>
              <th>Image</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product, index) => (
                <tr key={product.id}>
                  <td>{index + 1}</td>
                  <td>{product.category}</td>
                  <td>{product.title}</td>
                  <td>{product.description}</td>
                  <td>{product.price}</td>
                  <td>
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.title}
                        style={{
                          width: "100px",
                          height: "60px",
                          objectFit: "cover",
                          borderRadius: "6px",
                        }}
                      />
                    ) : (
                      "No Image"
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-info btn-sm"
                      onClick={() => setSelectedProduct(product)} 
                    >
                      <FaEye />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7">No products found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal (show only if selectedProduct exists) */}
      {selectedProduct && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h4>{selectedProduct.title}</h4>
            <p>
              <strong>Category:</strong> {selectedProduct.category}
            </p>
            <p>
              <strong>Description:</strong> {selectedProduct.description}
            </p>
            <p>
              <strong>Price:</strong> {selectedProduct.price}
            </p>
            {selectedProduct.image_url && (
              <img
                src={selectedProduct.image_url}
                alt={selectedProduct.title}
                style={{
                  maxWidth: "300px",
                  maxHeight: "300px",
                  objectFit: "contain",
                  borderRadius: "8px",
                  marginTop: "10px",
                }}
              />
            )}
            <button
              className="btn btn-secondary mt-3"
              onClick={() => setSelectedProduct(null)} // modal close
            >
              Close
            </button>
          </div>

          {/* Modal CSS */}
          <style jsx>{`
            .modal-overlay {
              position: fixed;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              background: rgba(0, 0, 0, 0.7);
              display: flex;
              justify-content: center;
              align-items: center;
              z-index: 9999;
            }
            .modal-content {
              background: #070a11;
              color: white;
              padding: 20px;
              border-radius: 10px;
              width: 400px;
              max-height: 90vh;
              overflow-y: auto;
              text-align: center;
            }
          `}</style>
        </div>
      )}
    </div>
  );
};

export default SellerProducts;
