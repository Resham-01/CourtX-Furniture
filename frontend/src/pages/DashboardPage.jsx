import React, { useState, useEffect, useContext } from 'react';
import { Row, Col, Table, Button, Card } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const DashboardPage = () => {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        if (user) {
            const fetchOrders = async () => {
                const { data } = await api.get('/orders/myorders');
                setOrders(data);
            };
            fetchOrders();
        }
    }, [user]);

    return (
        <Row>
            <Col md={3}>
                <Card className="shadow-sm mb-4">
                    <Card.Header className="bg-primary text-white">
                        <h4 className="mb-0">My Account</h4>
                    </Card.Header>
                    <Card.Body>
                        <p><strong>Name: </strong>{user?.name}</p>
                        <p><strong>Email: </strong>{user?.email}</p>
                        <p>
                            <strong>Role: </strong>
                            {user?.isAdmin ? (
                                <span className="badge bg-danger">Admin</span>
                            ) : (
                                <span className="badge bg-primary">Customer</span>
                            )}
                        </p>
                        <Link to="/profile" className="btn btn-primary btn-sm w-100 mt-3">
                            Manage Profile
                        </Link>
                    </Card.Body>
                </Card>
            </Col>
            <Col md={9}>
                <h2>My Orders</h2>
                {orders.length === 0 ? (
                    <div className="alert alert-info">No orders found</div>
                ) : (
                    <Table striped bordered hover responsive className="table-sm">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>DATE</th>
                                <th>TOTAL</th>
                                <th>PAID</th>
                                <th>DELIVERED</th>
                                <th>DETAILS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => (
                                <tr key={order._id}>
                                    <td>{order._id}</td>
                                    <td>{order.createdAt.substring(0, 10)}</td>
                                    <td>{order.totalPrice}</td>
                                    <td>
                                        {order.isPaid ? (
                                            order.paidAt.substring(0, 10)
                                        ) : (
                                            <i className="fas fa-times" style={{ color: 'red' }}></i>
                                        )}
                                    </td>
                                    <td>
                                        {order.isDelivered ? (
                                            order.deliveredAt.substring(0, 10)
                                        ) : (
                                            <i className="fas fa-times" style={{ color: 'red' }}></i>
                                        )}
                                    </td>
                                    <td>
                                        <LinkContainer to={`/order/${order._id}`}>
                                            <Button className="btn-sm" variant="light">
                                                Details
                                            </Button>
                                        </LinkContainer>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </Col>
        </Row>
    );
};

export default DashboardPage;
