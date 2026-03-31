import React, { useEffect, useState } from 'react';
import { Row, Col, Spinner, Alert } from 'react-bootstrap';
import Product from '../components/Product';
import api from '../services/api';

const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError('');
                const { data } = await api.get(`/products${keyword ? `?keyword=${keyword}` : ''}`);
                setProducts(data || []);
            } catch (err) {
                console.error('Error fetching products:', err);
                setError('Failed to load products. Please try again later.');
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [keyword]);

    return (
        <>
            <div className="text-center mb-4">
                <h1>Discover Premium Furniture</h1>
                <p className="text-muted">Transform your space with our curated collection</p>
            </div>
            
            {/* Search Box */}
            <div className="mb-4">
                <input
                    type="text"
                    placeholder="🔍 Search furniture..."
                    className="form-control"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="text-center py-5">
                    <Spinner animation="border" role="status" variant="primary">
                        <span className="visually-hidden">Loading...</span>
                    </Spinner>
                    <p className="mt-3 text-muted">Loading products...</p>
                </div>
            ) : error ? (
                <Alert variant="danger">{error}</Alert>
            ) : products.length === 0 ? (
                <Alert variant="info" className="text-center">
                    <h4>No products found</h4>
                    <p>Try adjusting your search terms or check back later.</p>
                </Alert>
            ) : (
                <Row>
                    {products.map((product) => (
                        <Col key={product._id} sm={12} md={6} lg={4} xl={3}>
                            <Product product={product} />
                        </Col>
                    ))}
                </Row>
            )}
        </>
    );
};

export default HomePage;
