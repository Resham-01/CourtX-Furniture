import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Form, Button, Container, Image, Alert } from 'react-bootstrap';
import { toast } from 'react-toastify';
import api from '../services/api';

const FURNITURE_CATEGORIES = [
    'Sofa',
    'Chair',
    'Table',
    'Bed',
    'Storage',
    'Cabinet',
    'Desk',
    'Bookshelf',
    'Dining Set',
    'Office Furniture'
];

const ProductEditPage = () => {
    const params = useParams();
    const navigate = useNavigate();
    const productId = params.id;

    const [name, setName] = useState('');
    const [price, setPrice] = useState(0);
    const [image, setImage] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');
    const [brand, setBrand] = useState('');
    const [category, setCategory] = useState('Sofa');
    const [countInStock, setCountInStock] = useState(0);
    const [description, setDescription] = useState('');
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const { data } = await api.get(`/products/${productId}`);
                setName(data.name);
                setPrice(data.price);
                setImage(data.image);
                setImagePreview(data.image);
                setBrand(data.brand);
                setCategory(data.category || 'Sofa');
                setCountInStock(data.countInStock);
                setDescription(data.description);
            } catch {
                toast.error('Failed to load product');
            }
        };
        if (productId) {
            fetchProduct();
        }
    }, [productId]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.match('image.*')) {
                toast.error('Please select an image file');
                return;
            }
            // Validate file size (5MB)
            if (file.size > 5 * 1024 * 1024) {
                toast.error('Image size should be less than 5MB');
                return;
            }
            setImageFile(file);
            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const submitHandler = async (e) => {
        e.preventDefault();
        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('name', name);
            formData.append('price', price);
            formData.append('brand', brand);
            formData.append('category', category);
            formData.append('countInStock', countInStock);
            formData.append('description', description);
            
            // Only append image if new file is selected, otherwise use existing image URL
            if (imageFile) {
                formData.append('image', imageFile);
            } else if (image) {
                formData.append('image', image);
            }

            await api.put(`/products/${productId}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            
            toast.success('Product updated successfully!', {
                position: "top-right",
                autoClose: 2000,
            });
            navigate('/admin/productlist');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update product', {
                position: "top-right",
                autoClose: 3000,
            });
        } finally {
            setUploading(false);
        }
    };

    return (
        <Container>
            <Link to="/admin/productlist" className="btn btn-light my-3">
                Go Back
            </Link>
            <h1>Edit Product</h1>
            <Form onSubmit={submitHandler}>
                <Form.Group controlId="name">
                    <Form.Label>Name</Form.Label>
                    <Form.Control
                        type="name"
                        placeholder="Enter name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    ></Form.Control>
                </Form.Group>

                <Form.Group controlId="price">
                    <Form.Label>Price</Form.Label>
                    <Form.Control
                        type="number"
                        placeholder="Enter price"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                    ></Form.Control>
                </Form.Group>

                <Form.Group controlId="image" className="mb-3">
                    <Form.Label>Product Image</Form.Label>
                    <Form.Control
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                    />
                    <Form.Text className="text-muted">
                        Upload an image file (JPG, PNG, GIF, WEBP - Max 5MB) or use URL below
                    </Form.Text>
                    {imagePreview && (
                        <div className="mt-3">
                            <Image 
                                src={imagePreview} 
                                alt="Product preview" 
                                fluid 
                                style={{ maxHeight: '300px', borderRadius: '8px' }}
                            />
                        </div>
                    )}
                    <Form.Control
                        type="text"
                        placeholder="Or enter image URL"
                        value={image}
                        onChange={(e) => {
                            setImage(e.target.value);
                            if (e.target.value) {
                                setImagePreview(e.target.value);
                            }
                        }}
                        className="mt-2"
                    />
                </Form.Group>

                <Form.Group controlId="brand">
                    <Form.Label>Brand</Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="Enter brand"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                    ></Form.Control>
                </Form.Group>

                <Form.Group controlId="countInStock">
                    <Form.Label>Count In Stock</Form.Label>
                    <Form.Control
                        type="number"
                        placeholder="Enter stock"
                        value={countInStock}
                        onChange={(e) => setCountInStock(e.target.value)}
                    ></Form.Control>
                </Form.Group>

                <Form.Group controlId="category" className="mb-3">
                    <Form.Label>Category</Form.Label>
                    <Form.Select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        required
                    >
                        {FURNITURE_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </Form.Select>
                    <Form.Text className="text-muted">
                        Select the furniture category
                    </Form.Text>
                </Form.Group>

                <Form.Group controlId="description" className="mb-3">
                    <Form.Label>Description</Form.Label>
                    <Form.Control
                        as="textarea"
                        rows={4}
                        placeholder="Enter product description..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                    />
                </Form.Group>

                <Button 
                    type="submit" 
                    variant="primary" 
                    className="mt-3"
                    disabled={uploading}
                    size="lg"
                >
                    {uploading ? 'Updating...' : 'Update Product'}
                </Button>
            </Form>
        </Container>
    );
};

export default ProductEditPage;
