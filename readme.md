


-----------------------------
cement,painting brush,color paint,masonry nails,iron sheets.

The database name is SMS.The web-application should allow user to perform crud operations,search records and should be responsive.Create a session based login user account where the user should first register and then login. and the report page must generate a daily status report that displays a comprehensive list of items' names, total quantity received, total quantity issued out and the remaining quantity in stock for each item.
Create an application that manages employee records and keeps track of purchases and sales records.the application will manage all its applications and eliminate duplications,ensure data consistency and support decision making,the system must also allow users to input,process,store,retrieve data efficiently and support accurate reporting you will use react.js for frontend.

the attributes are:

1.user(userid(PK),userName,password)

2.stockin(stockinId(PK),userId(FK),itemname,description,quantityin,totalquantityin,suppliername,stockindate)

3.stockout(stockoutId,stockInId(FK),userId(FK),stockoutDate,totalquantityout,quantityout)

when an item is received,its quantity in stock increases and when an item is issued out of stock its quantity in stock reduces.Each stockIn record shows items received and the user who recorded the transaction.Each stockout record shows items issued and the user who recorded the transaction.

Consider the following items:Steel bars, wheelbarrows,ceramic tiles,c






## Tech Stack

### Frontend

- React Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React icons

### Backend

- Node.js
- Express.js
- MySQL2
- Raw SQL queries
- bcrypt password hashing
- express-session authentication
- express-mysql-session session store

### Database

- MySQL
- Database name: `SMS`

---

