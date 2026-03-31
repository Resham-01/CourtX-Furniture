import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { Row, Col, ListGroup, Image, Card, Button } from 'react-bootstrap';
import { toast } from 'react-toastify';
import api from '../services/api';
import jsPDF from 'jspdf';
import { AuthContext } from '../context/AuthContext';

const OrderPage = () => {
    const params = useParams();
    const [order, setOrder] = useState(null);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const fetchOrder = async () => {
            const { data } = await api.get(`/orders/${params.id}`);
            setOrder(data);
        };
        fetchOrder();
    }, [params.id]);

    const deliverHandler = async () => {
        try {
            const { data } = await api.put(`/orders/${order._id}/deliver`);
            setOrder(data);
            toast.success('Order Marked as Delivered!', {
                position: "top-right",
                autoClose: 2000,
            });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error updating order', {
                position: "top-right",
                autoClose: 4000,
            });
        }
    };

    const generatePDF = () => {
        const doc = new jsPDF();
        doc.text(`CourtX Furniture Receipt`, 10, 10);
        doc.text(`Order ID: ${order._id}`, 10, 20);
        doc.text(`User: ${order.user.name}`, 10, 30);
        doc.text(`Date: ${order.createdAt.substring(0, 10)}`, 10, 40);

        // Items
        let y = 60;
        order.orderItems.forEach(item => {
            doc.text(`${item.name} x ${item.qty} = $${item.price * item.qty}`, 10, y);
            y += 10;
        });

        doc.text(`Total: $${order.totalPrice}`, 10, y + 10);
        doc.text(`Shipping Address: ${order.shippingAddress.address}, ${order.shippingAddress.city}`, 10, y + 20);
        doc.text(`Payment: ${order.isPaid ? 'Paid' : 'Not Paid'}`, 10, y + 30);

        doc.save(`receipt-${order._id}.pdf`);
    };

    if (!order) return <div>Loading...</div>;

    return (
        <>
            <h1>Order {order._id}</h1>
            <Row>
                <Col md={8}>
                    <ListGroup variant="flush">
                        <ListGroup.Item>
                            <h2>Shipping</h2>
                            <p><strong>Name: </strong> {order.user.name}</p>
                            <p><strong>Email: </strong> {order.user.email}</p>
                            <p>
                                <strong>Address: </strong>
                                {order.shippingAddress.address}, {order.shippingAddress.city},{' '}
                                {order.shippingAddress.postalCode}, {order.shippingAddress.country}
                            </p>
                            {order.isDelivered ? (
                                <div className="alert alert-success">Delivered</div>
                            ) : (
                                <div className="alert alert-danger">Not Delivered</div>
                            )}
                        </ListGroup.Item>

                        <ListGroup.Item>
                            <h2>Payment Method</h2>
                            <p><strong>Method: </strong> {order.paymentMethod}</p>
                            {order.isPaid ? (
                                <div className="alert alert-success">Paid on {order.paidAt.substring(0, 10)}</div>
                            ) : order.paymentMethod === 'Cash On Delivery' ? (
                                <div className="alert alert-warning">Awaiting Payment upon Delivery</div>
                            ) : (
                                <div className="alert alert-danger">Not Paid</div>
                            )}
                        </ListGroup.Item>

                        <ListGroup.Item>
                            <h2>Order Items</h2>
                            {order.orderItems.length === 0 ? (
                                <div className="alert alert-info">Order is empty</div>
                            ) : (
                                <ListGroup variant="flush">
                                    {order.orderItems.map((item, index) => (
                                        <ListGroup.Item key={index}>
                                            <Row>
                                                <Col md={1}>
                                                    <Image src={item.image} alt={item.name} fluid rounded />
                                                </Col>
                                                <Col>
                                                    {item.name}
                                                </Col>
                                                <Col md={4}>
                                                    {item.qty} x ${item.price} = ${(item.qty * item.price).toFixed(2)}
                                                </Col>
                                            </Row>
                                        </ListGroup.Item>
                                    ))}
                                </ListGroup>
                            )}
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
                                    <Col>Total</Col>
                                    <Col>${order.totalPrice}</Col>
                                </Row>
                            </ListGroup.Item>
                            {order.isPaid && (
                                <ListGroup.Item>
                                    <Button type="button" className="btn-block" onClick={generatePDF}>
                                        Download Receipt (PDF)
                                    </Button>
                                </ListGroup.Item>
                            )}
                            {user && user.isAdmin && !order.isDelivered && (
                                <ListGroup.Item>
                                    <Button type="button" className="btn-block w-100 mt-2 bg-success border-0" onClick={deliverHandler}>
                                        Mark As Delivered
                                    </Button>
                                </ListGroup.Item>
                            )}
                        </ListGroup>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default OrderPage;
