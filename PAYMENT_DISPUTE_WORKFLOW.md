# Payment & Dispute Workflow Implementation

## Workflow Overview

1. **Customer places order** → Order status: `pending`, Payment status: `pending`
2. **Customer uploads payment proof** → Payment status stays `pending` until admin confirms
3. **Admin confirms payment** → Payment status: `paid`, Order status: `confirmed` or `in_progress`
4. **Admin marks as delivered** → Order status: `delivered`
5. **Customer can dispute** → Order status: `disputed` (only if delivered)
6. **Admin resolves dispute** → Order status: `completed`

## Backend Changes Completed

### Models (orders/models.py)
- Added `delivered` and `disputed` statuses to STATUS_CHOICES
- Added dispute fields: `dispute_reason`, `dispute_resolved`, `dispute_resolution`
- Migration created and applied

### API Endpoints (orders/api.py)
- `POST /api/orders/{id}/payment-proof` - Upload payment proof (customer)
- `POST /api/orders/{id}/dispute` - Create dispute (customer, only for delivered orders)
- `POST /api/admin/orders/{id}/resolve-dispute` - Resolve dispute (admin)
- `PATCH /admin/orders/{id}` - Update order status/payment status (admin)

### Frontend API Service (frontend/src/services/api.js)
- Added `uploadPaymentProof(id, formData)`
- Added `dispute(id, reason)`
- Added `admin.update(id, data)`
- Added `admin.resolveDispute(id, resolution)`
- Added `admin.list()`

## Frontend Implementation Needed

### 1. Update Orders.jsx (Customer View)
Add action buttons to each order based on status:
- **If payment_status === 'pending' && no payment_proof**: Show "Upload Payment Proof" button
- **If status === 'delivered'**: Show "Report Issue" button to dispute
- **If status === 'disputed'**: Show dispute details and resolution when resolved

### 2. Create AdminOrders.jsx
New page to show all orders with management features:
- List all orders from all customers
- Show customer information for each order
- Action buttons:
  - **If payment_proof exists && payment_status === 'pending'**: Show "Confirm Payment" button
  - **Status dropdown** to change order status (confirmed, in_progress, delivered, etc.)
  - **If status === 'disputed'**: Show "Resolve Dispute" button
- Filter by status, payment status
- Search by customer email or order ID

### 3. Add Payment Proof Upload Modal
Component for customers to upload payment proof image

### 4. Add Dispute Modal
Component for customers to enter dispute reason

### 5. Add Admin Dispute Resolution Modal
Component for admin to enter resolution details

## Database Schema

```
Order Model:
- status: pending → confirmed → in_progress → delivered → [disputed] → completed
- payment_status: pending → paid
- payment_proof: ImageField (uploaded by customer)
- dispute_reason: TextField (entered by customer)
- dispute_resolved: Boolean
- dispute_resolution: TextField (entered by admin)
```

## Next Steps
1. Update Orders.jsx to add payment proof upload and dispute buttons
2. Create AdminOrders.jsx page
3. Add to admin navigation
4. Create modal components for payment proof upload, dispute, and resolution
