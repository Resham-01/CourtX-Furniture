import React, { useState, useEffect, useContext } from 'react';
import { Form, Button, Container, Row, Col, Card, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const ProfilePage = () => {
    const { user, updateUser } = useContext(AuthContext);
    const navigate = useNavigate();
    
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingProfile, setLoadingProfile] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        const fetchProfile = async () => {
            try {
                const { data } = await api.get('/users/profile');
                setName(data.name);
                setEmail(data.email);
            } catch {
                toast.error('Failed to load profile');
            } finally {
                setLoadingProfile(false);
            }
        };

        fetchProfile();
    }, [user, navigate]);

    const submitHandler = async (e) => {
        e.preventDefault();
        
        // Validate name and email
        if (!name.trim()) {
            toast.error('Name is required');
            return;
        }

        if (!email.trim()) {
            toast.error('Email is required');
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            toast.error('Please enter a valid email address');
            return;
        }

        // Validate password if provided
        if (password) {
            if (password.length < 6) {
                toast.error('Password must be at least 6 characters');
                return;
            }
            
            if (password !== confirmPassword) {
                toast.error('Passwords do not match');
                return;
            }
        }

        setLoading(true);
        try {
            const updateData = {
                name: name.trim(),
                email: email.trim().toLowerCase(),
            };

            // Only include password if provided
            if (password && password.trim()) {
                updateData.password = password;
            }

            console.log('Updating profile with:', { ...updateData, password: updateData.password ? '***' : 'not provided' });

            const { data } = await api.put('/users/profile', updateData);
            
            // Update user in context and localStorage
            updateUser(data);
            
            toast.success('Profile updated successfully!', {
                position: "top-right",
                autoClose: 2000,
            });
            
            // Clear password fields
            setPassword('');
            setConfirmPassword('');
        } catch (error) {
            console.error('Profile update error:', error);
            const errorMessage = error.response?.data?.message || error.message || 'Failed to update profile';
            toast.error(errorMessage, {
                position: "top-right",
                autoClose: 4000,
            });
        } finally {
            setLoading(false);
        }
    };

    if (loadingProfile) {
        return (
            <Container>
                <div className="text-center py-5">
                    <p>Loading profile...</p>
                </div>
            </Container>
        );
    }

    return (
        <Container>
            <Row className="justify-content-center">
                <Col md={8} lg={6}>
                    <Link to="/dashboard" className="btn btn-light my-3">
                        ← Back to Dashboard
                    </Link>
                    
                    <Card className="shadow-sm">
                        <Card.Header className="bg-primary text-white">
                            <h2 className="mb-0">My Profile</h2>
                            <small>Manage your account information</small>
                        </Card.Header>
                        <Card.Body>
                            <Form onSubmit={submitHandler}>
                                <Form.Group controlId="name" className="mb-3">
                                    <Form.Label>Full Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Enter your name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group controlId="email" className="mb-3">
                                    <Form.Label>Email Address</Form.Label>
                                    <Form.Control
                                        type="email"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </Form.Group>

                                <hr className="my-4" />

                                <h5 className="mb-3">Change Password (Optional)</h5>
                                <Alert variant="info" className="mb-3">
                                    Leave password fields empty if you don't want to change your password.
                                </Alert>

                                <Form.Group controlId="password" className="mb-3">
                                    <Form.Label>New Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        placeholder="Enter new password (min 6 characters)"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        minLength={6}
                                    />
                                    <Form.Text className="text-muted">
                                        Minimum 6 characters
                                    </Form.Text>
                                </Form.Group>

                                <Form.Group controlId="confirmPassword" className="mb-3">
                                    <Form.Label>Confirm New Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        placeholder="Confirm new password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        minLength={6}
                                    />
                                </Form.Group>

                                <div className="d-grid gap-2">
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        size="lg"
                                        disabled={loading}
                                    >
                                        {loading ? 'Updating...' : 'Update Profile'}
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>

                    <Card className="mt-4 shadow-sm">
                        <Card.Body>
                            <h5>Account Information</h5>
                            <hr />
                            <p className="mb-2">
                                <strong>Account Type:</strong>{' '}
                                {user?.isAdmin ? (
                                    <span className="badge bg-danger">Admin</span>
                                ) : (
                                    <span className="badge bg-primary">Customer</span>
                                )}
                            </p>
                            <p className="mb-0">
                                <strong>User ID:</strong> {user?._id}
                            </p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default ProfilePage;
