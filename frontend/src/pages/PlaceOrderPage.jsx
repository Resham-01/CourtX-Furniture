import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Button, Row, Col, ListGroup, Image, Card, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { toast } from 'react-toastify';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const PlaceOrderPage = () => {
    const params = useParams(); // product id
    const location = useLocation();
    const navigate = useNavigate();
    useContext(AuthContext); // Used for authentication context if needed, but 'user' variable wasn't used.

    const [product, setProduct] = useState({});
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [postalCode, setPostalCode] = useState('');
    const [country, setCountry] = useState('');
    const [clientId, setClientId] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('PayPal');

    // Get qty from query default 1
    const qty = location.search ? Number(location.search.split('=')[1]) : 1;

    useEffect(() => {
        const fetchProduct = async () => {
            const { data } = await api.get(`/products/${params.id}`);
            setProduct(data);
        };

        const getPayPalClientId = async () => {
            const { data } = await api.get('/config/paypal');
            setClientId(data);
        }

        fetchProduct();
        getPayPalClientId();
    }, [params.id]);

    const itemsPrice = product.price * qty;
    const shippingPrice = itemsPrice > 100 ? 0 : 10;
    const taxPrice = Number((0.07 * itemsPrice).toFixed(2));
    const totalPrice = (Number(itemsPrice) + Number(shippingPrice) + Number(taxPrice)).toFixed(2);

    const placeOrderHandler = async () => {
        try {
            const orderData = {
                orderItems: [
                    {
                        name: product.name,
                        qty,
                        image: product.image,
                        price: product.price,
                        product: product._id
                    }
                ],
                shippingAddress: {
                    address, city, postalCode, country
                },
                paymentMethod: 'Cash On Delivery',
                totalPrice: parseFloat(totalPrice),
            };

            const { data } = await api.post('/orders', orderData);

            toast.success('Order placed successfully via Cash on Delivery!', {
                position: "top-right",
                autoClose: 2000,
            });
            navigate(`/order/${data._id}`);
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Error creating order. Please try again.', {
                position: "top-right",
                autoClose: 4000,
            });
        }
    };

    const successPaymentHandler = async (paymentResult) => {
        try {
            const orderData = {
                orderItems: [
                    {
                        name: product.name,
                        qty,
                        image: product.image,
                        price: product.price,
                        product: product._id
                    }
                ],
                shippingAddress: {
                    address, city, postalCode, country
                },
                paymentMethod: 'PayPal',
                totalPrice: parseFloat(totalPrice),
            };

            const { data } = await api.post('/orders', orderData);

            // Mark as paid
            await api.put(`/orders/${data._id}/pay`, {
                id: paymentResult.id,
                status: paymentResult.status,
                update_time: paymentResult.update_time,
                payer: {
                    email_address: paymentResult.payer.email_address
                }
            });

            toast.success('Order placed successfully!', {
                position: "top-right",
                autoClose: 2000,
            });
            navigate(`/order/${data._id}`);
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Error creating order. Please try again.', {
                position: "top-right",
                autoClose: 4000,
            });
        }
    };

    if (!product._id || !clientId) return <div>Loading...</div>;

    const isAddressFilled = address && city && postalCode && country;

    return (
        <>
            <Row>
                <Col md={8}>
                    <ListGroup variant="flush">
                        <ListGroup.Item>
                            <h2>Shipping</h2>
                            <Form>
                                <Form.Group controlId="address" className="mb-2">
                                    <Form.Label>Address</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Enter address"
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        required
                                    ></Form.Control>
                                </Form.Group>
                                <Form.Group controlId="city" className="mb-2">
                                    <Form.Label>City</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Enter city"
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                        required
                                    ></Form.Control>
                                </Form.Group>
                                <Form.Group controlId="postalCode" className="mb-2">
                                    <Form.Label>Postal Code</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Enter postal code"
                                        value={postalCode}
                                        onChange={(e) => setPostalCode(e.target.value)}
                                        required
                                    ></Form.Control>
                                </Form.Group>
                                <Form.Group controlId="country" className="mb-2">
                                    <Form.Label>Country</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Enter country"
                                        value={country}
                                        onChange={(e) => setCountry(e.target.value)}
                                        required
                                    ></Form.Control>
                                </Form.Group>
                                
                                <Form.Group className="mb-2 mt-4">
                                    <Form.Label as="legend">Payment Method</Form.Label>
                                    <Col>
                                        <Form.Check
                                            type="radio"
                                            label="Pay Instant (PayPal / Card)"
                                            id="PayPal"
                                            name="paymentMethod"
                                            value="PayPal"
                                            checked={paymentMethod === 'PayPal'}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                        ></Form.Check>
                                        <Form.Check
                                            type="radio"
                                            label="Pay After Delivery (Cash on Delivery)"
                                            id="CashOnDelivery"
                                            name="paymentMethod"
                                            value="Cash On Delivery"
                                            checked={paymentMethod === 'Cash On Delivery'}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                        ></Form.Check>
                                    </Col>
                                </Form.Group>
                            </Form>
                        </ListGroup.Item>

                        <ListGroup.Item>
                            <h2>Order Items</h2>
                            <ListGroup.Item>
                                <Row>
                                    <Col md={1}>
                                        <Image src={product.image} alt={product.name} fluid rounded />
                                    </Col>
                                    <Col>
                                        <Link to={`/product/${product._id}`}>{product.name}</Link>
                                    </Col>
                                    <Col md={4}>
                                        {qty} x ${product.price} = ${(qty * product.price).toFixed(2)}
                                    </Col>
                                </Row>
                            </ListGroup.Item>
                        </ListGroup.Item>
                    </ListGroup>
                </Col>
                <Col md={4}>
                    <Card>
                        <ListGroup variant="flush">
                            <ListGroup.Item>
                                <h2>Order Summary</h2>
                            </ListGroup.Item>
                            <ListGroup.Item>
                                <Row>
                                    <Col>Items</Col>
                                    <Col>${itemsPrice.toFixed(2)}</Col>
                                </Row>
                            </ListGroup.Item>
                            <ListGroup.Item>
                                <Row>
                                    <Col>Shipping</Col>
                                    <Col>${shippingPrice.toFixed(2)}</Col>
                                </Row>
                            </ListGroup.Item>
                            <ListGroup.Item>
                                <Row>
                                    <Col>Tax</Col>
                                    <Col>${taxPrice.toFixed(2)}</Col>
                                </Row>
                            </ListGroup.Item>
                            <ListGroup.Item>
                                <Row>
                                    <Col>Total</Col>
                                    <Col>${totalPrice}</Col>
                                </Row>
                            </ListGroup.Item>
                            <ListGroup.Item>
                                {!isAddressFilled ? (
                                    <div className="alert alert-warning">Please fill in address details</div>
                                ) : paymentMethod === 'PayPal' ? (
                                    <PayPalScriptProvider options={{ "client-id": clientId, currency: "USD" }}>
                                        <PayPalButtons
                                            style={{ layout: "vertical" }}
                                            createOrder={(data, actions) => {
                                                return actions.order.create({
                                                    purchase_units: [{
                                                        amount: { value: totalPrice }
                                                    }]
                                                });
                                            }}
                                            onApprove={(data, actions) => {
                                                return actions.order.capture().then((details) => {
                                                    successPaymentHandler(details);
                                                });
                                            }}
                                        />
                                    </PayPalScriptProvider>
                                ) : (
                                    <Button
                                        type="button"
                                        className="btn-block w-100 p-2 border-0 bg-primary text-white"
                                        onClick={placeOrderHandler}
                                    >
                                        Place Order (Cash on Delivery)
                                    </Button>
                                )}
                            </ListGroup.Item>
                        </ListGroup>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default PlaceOrderPage;
