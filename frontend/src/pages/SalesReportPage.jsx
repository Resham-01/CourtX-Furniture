import React, { useEffect, useState, useContext } from 'react';
import { Table, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const SalesReportPage = () => {
    const [reportData, setReportData] = useState([]);
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (user && user.isAdmin) {
            const fetchReport = async () => {
                const { data } = await api.get('/reports/sales');
                setReportData(data);
            };
            fetchReport();
        } else {
            navigate('/login');
        }
    }, [user, navigate]);

    return (
        <>
            <h1>Monthly Sales Report</h1>
            <Row>
                <Col>
                    {reportData.length === 0 ? (
                        <div className="alert alert-info">No sales data found</div>
                    ) : (
                        <Table striped bordered hover responsive>
                            <thead>
                                <tr>
                                    <th>Year</th>
                                    <th>Month</th>
                                    <th>Total Sales ($)</th>
                                    <th>Total Orders</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reportData.map((item, index) => (
                                    <tr key={index}>
                                        <td>{item._id.year}</td>
                                        <td>{item._id.month}</td>
                                        <td>{item.totalSales.toFixed(2)}</td>
                                        <td>{item.count}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    )}
                </Col>
            </Row>
        </>
    );
};

export default SalesReportPage;
