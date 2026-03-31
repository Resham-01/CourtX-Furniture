import React from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Product = ({ product }) => {
    if (!product) {
        return null;
    }

    const renderStars = (rating) => {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - Math.ceil(rating);
        
        return (
            <>
                {'★'.repeat(fullStars)}
                {hasHalfStar && '☆'}
                {'☆'.repeat(emptyStars)}
            </>
        );
    };

    return (
        <Card className="product-card my-3">
            <div className="product-image-wrapper">
                <Link to={`/product/${product._id}`}>
                    <Card.Img 
                        src={product.image} 
                        variant="top" 
                        className="product-image"
                    />
                </Link>
                {product.countInStock === 0 && (
                    <Badge bg="danger" className="stock-badge">Out of Stock</Badge>
                )}
            </div>

            <Card.Body className="d-flex flex-column">
                <Link to={`/product/${product._id}`} className="text-decoration-none">
                    <Card.Title as="div" className="product-title">
                        <strong>{product.name}</strong>
                    </Card.Title>
                </Link>

                <Card.Text className="product-brand text-muted mb-2">
                    {product.brand}
                </Card.Text>

                <Card.Text as="div" className="product-rating mb-2">
                    <div className="d-flex align-items-center">
                        <span className="me-2" style={{ color: '#ffc107', fontSize: '1rem' }}>
                            {renderStars(product.rating || 0)}
                        </span>
                        <small className="text-muted">
                            ({product.numReviews || 0} {product.numReviews === 1 ? 'review' : 'reviews'})
                        </small>
                    </div>
                </Card.Text>

                <div className="mt-auto">
                    <Card.Text as="h4" className="product-price mb-3">
                        ${product.price?.toFixed(2)}
                    </Card.Text>
                    
                    <Link to={`/product/${product._id}`}>
                        <Button 
                            variant="primary" 
                            className="w-100 view-btn"
                            size="lg"
                        >
                            👁️ View Details
                        </Button>
                    </Link>
                </div>
            </Card.Body>
        </Card>
    );
};

export default Product;
