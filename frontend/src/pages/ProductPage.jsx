import React, { useState, useEffect, useContext } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Row, Col, Image, ListGroup, Card, Button, Form, Badge } from 'react-bootstrap';
import { toast } from 'react-toastify';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const ProductPage = () => {
    const [product, setProduct] = useState({});
    const [reviews, setReviews] = useState([]);
    const [qty, setQty] = useState(1);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');

    const params = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const fetchProduct = async () => {
            const { data } = await api.get(`/products/${params.id}`);
            setProduct(data);
        };
        const fetchReviews = async () => {
            try {
                const { data } = await api.get(`/products/${params.id}/reviews`);
                setReviews(data);
            } catch (error) {
                console.error('Error fetching reviews:', error);
            }
        };
        fetchProduct();
        fetchReviews();
    }, [params.id]);

    const submitReviewHandler = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/products/${params.id}/reviews`, {
                rating,
                comment,
            });
            toast.success('Review submitted successfully!', {
                position: "top-right",
                autoClose: 3000,
            });
            setRating(0);
            setComment('');
            // Refresh product and reviews
            const { data } = await api.get(`/products/${params.id}`);
            setProduct(data);
            const { data: reviewsData } = await api.get(`/products/${params.id}/reviews`);
            setReviews(reviewsData);
        } catch (error) {
            toast.error(error.response?.data?.message || error.message || 'Failed to submit review', {
                position: "top-right",
                autoClose: 4000,
            });
        }
    };

    const buyNowHandler = () => {
        if (!user) {
            navigate(`/login?redirect=/placeorder/${product._id}?qty=${qty}`);
        } else {
            navigate(`/placeorder/${product._id}?qty=${qty}`);
        }
    };

    return (
        <>
            <Link className="btn btn-light my-3" to="/">
                Go Back
            </Link>
            <Row>
                <Col md={6}>
                    <Image src={product.image} alt={product.name} fluid />
                </Col>
                <Col md={3}>
                    <ListGroup variant="flush">
                        <ListGroup.Item>
                            <h3>{product.name}</h3>
                        </ListGroup.Item>
                        <ListGroup.Item>
                            Price: ${product.price}
                        </ListGroup.Item>
                        <ListGroup.Item>
                            Description: {product.description}
                        </ListGroup.Item>
                    </ListGroup>
                </Col>
                <Col md={3}>
                    <Card>
                        <ListGroup variant="flush">
                            <ListGroup.Item>
                                <Row>
                                    <Col>Price:</Col>
                                    <Col>
                                        <strong>${product.price}</strong>
                                    </Col>
                                </Row>
                            </ListGroup.Item>

                            <ListGroup.Item>
                                <Row>
                                    <Col>Status:</Col>
                                    <Col>
                                        {product.countInStock > 0 ? 'In Stock' : 'Out Of Stock'}
                                    </Col>
                                </Row>
                            </ListGroup.Item>

                            {product.countInStock > 0 && (
                                <ListGroup.Item>
                                    <Row>
                                        <Col>Qty</Col>
                                        <Col>
                                            <Form.Control
                                                as="select"
                                                value={qty}
                                                onChange={(e) => setQty(e.target.value)}
                                            >
                                                {[...Array(product.countInStock).keys()].map(
                                                    (x) => (
                                                        <option key={x + 1} value={x + 1}>
                                                            {x + 1}
                                                        </option>
                                                    )
                                                )}
                                            </Form.Control>
                                        </Col>
                                    </Row>
                                </ListGroup.Item>
                            )}

                            <ListGroup.Item>
                                <Button
                                    onClick={buyNowHandler}
                                    className="btn-block"
                                    type="button"
                                    disabled={product.countInStock === 0}
                                >
                                    Buy Now
                                </Button>
                            </ListGroup.Item>
                        </ListGroup>
                    </Card>
                </Col>
            </Row>
            <Row className="mt-4">
                <Col md={8}>
                    <h2 className="mb-4">Customer Reviews</h2>
                    {reviews.length === 0 ? (
                        <div className="alert alert-info">No reviews yet. Be the first to review!</div>
                    ) : (
                        <ListGroup variant="flush" className="mb-4">
                            {reviews.map((review) => (
                                <ListGroup.Item key={review._id} className="review-item">
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <div>
                                            <strong>{review.name}</strong>
                                            <div className="mt-1">
                                                {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                                                <span className="ms-2 text-muted">({review.rating}/5)</span>
                                            </div>
                                        </div>
                                        <small className="text-muted">
                                            {new Date(review.createdAt).toLocaleDateString()}
                                        </small>
                                    </div>
                                    <p className="mb-0">{review.comment}</p>
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    )}
                    
                    <Card className="mt-4">
                        <Card.Body>
                            <h3 className="mb-3">Write a Review</h3>
                            {user ? (
                                <Form onSubmit={submitReviewHandler}>
                                    <Form.Group controlId="rating" className="mb-3">
                                        <Form.Label>Rating</Form.Label>
                                        <Form.Control
                                            as="select"
                                            value={rating}
                                            onChange={(e) => setRating(e.target.value)}
                                            required
                                        >
                                            <option value="">Select Rating...</option>
                                            <option value="1">1 - Poor</option>
                                            <option value="2">2 - Fair</option>
                                            <option value="3">3 - Good</option>
                                            <option value="4">4 - Very Good</option>
                                            <option value="5">5 - Excellent</option>
                                        </Form.Control>
                                    </Form.Group>
                                    <Form.Group controlId="comment" className="mb-3">
                                        <Form.Label>Your Review</Form.Label>
                                        <Form.Control
                                            as="textarea"
                                            rows="4"
                                            value={comment}
                                            onChange={(e) => setComment(e.target.value)}
                                            placeholder="Share your experience with this product..."
                                            required
                                        />
                                    </Form.Group>
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        size="lg"
                                        disabled={!rating || !comment}
                                    >
                                        Submit Review
                                    </Button>
                                </Form>
                            ) : (
                                <div className="alert alert-info">
                                    Please <Link to="/login">sign in</Link> to write a review
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default ProductPage;
