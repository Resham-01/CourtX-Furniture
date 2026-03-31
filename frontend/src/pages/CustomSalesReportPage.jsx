import React, { useEffect, useState, useContext } from 'react';
import { Table, Row, Col, Form, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import jsPDF from 'jspdf';
import { toast } from 'react-toastify';

const CustomSalesReportPage = () => {
    const [reportData, setReportData] = useState([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const fetchReport = async () => {
        try {
            let query = '/reports/custom-sales';
            if (startDate || endDate) {
                query += `?startDate=${startDate}&endDate=${endDate}`;
            }
            const { data } = await api.get(query);
            setReportData(data);
        } catch (error) {
            console.error('Error fetching report', error);
            toast.error('Failed to fetch report');
        }
    };

    useEffect(() => {
        if (user && user.isAdmin) {
            fetchReport();
        } else {
            navigate('/login');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, navigate]);

    const downloadPDF = () => {
        if (reportData.length === 0) {
            toast.warning('No data to download!');
            return;
        }

        const doc = new jsPDF();
        doc.text('Custom Date Sales Report', 10, 10);
        
        if (startDate || endDate) {
            doc.text(`Date Range: ${startDate || 'Start'} to ${endDate || 'End'}`, 10, 20);
        }

        let y = startDate || endDate ? 30 : 20;
        
        doc.text('Date & Time       |   Order ID       |  User      |  Amount', 10, y);
        y += 10;
        
        let totalSum = 0;
        reportData.forEach((item) => {
            const dt = new Date(item.paidAt).toLocaleDateString();
            const idShort = item._id.substring(0, 8);
            const user = item.user ? item.user.name.substring(0, 10) : 'Guest';
            const line = `${dt} | ${idShort}... | ${user} | $${item.totalPrice.toFixed(2)}`;
            doc.text(line, 10, y);
            y += 10;
            totalSum += item.totalPrice;
        });

        doc.text(`-----------------------------------------------------`, 10, y);
        doc.text(`Grand Total Sales: $${totalSum.toFixed(2)}`, 10, y + 10);
        doc.save(`custom-sales-report-${Date.now()}.pdf`);
    };

    return (
        <>
            <Row className="align-items-center mb-3">
                <Col md={3}>
                    <h1>Advanced Analytics</h1>
                </Col>
                <Col md={9} className="text-end">
                    <Form className="d-flex w-100 align-items-center justify-content-end" onSubmit={(e) => { e.preventDefault(); fetchReport(); }}>
                        <Form.Group className="me-2 d-flex align-items-center">
                            <Form.Label className="mb-0 me-2" style={{ whiteSpace: 'nowrap' }}>From Date</Form.Label>
                            <Form.Control type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                        </Form.Group>
                        <Form.Group className="me-2 d-flex align-items-center">
                            <Form.Label className="mb-0 me-2" style={{ whiteSpace: 'nowrap' }}>To Date</Form.Label>
                            <Form.Control type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                        </Form.Group>
                        <Button type="submit" variant="primary" className="me-2">Filter Data</Button>
                        <Button type="button" variant="success" onClick={downloadPDF} style={{ whiteSpace: 'nowrap' }}>Download PDF</Button>
                    </Form>
                </Col>
            </Row>
            <Row>
                <Col>
                    {reportData.length === 0 ? (
                        <div className="alert alert-info">No sales data found for the selected timeline</div>
                    ) : (
                        <>
                        <Table striped bordered hover responsive>
                            <thead>
                                <tr>
                                    <th>Date & Time</th>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Method</th>
                                    <th>Amount ($)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reportData.map((item, index) => (
                                    <tr key={index}>
                                        <td>{new Date(item.paidAt).toLocaleString()}</td>
                                        <td>{item._id}</td>
                                        <td>{item.user ? item.user.name : 'Guest'}</td>
                                        <td>{item.paymentMethod}</td>
                                        <td>${item.totalPrice.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                        <div className="text-end mb-4">
                            <h3>Total Sales: ${reportData.reduce((acc, item) => acc + item.totalPrice, 0).toFixed(2)}</h3>
                        </div>
                        </>
                    )}
                </Col>
            </Row>
        </>
    );
};

export default CustomSalesReportPage;
