export const UI_TEXT = {
    navbar: {
        logo: "PARTLOGIQ",
        menu: {
            title: "Menu",
            home: "Home",
            categories: "Categories",
            orders: "My Orders",
            settings: "Settings",
            logout: "Logout"
        },
        cart: "Cart",
        profile: "Profile",
        garage: {
            label: "My Garage",
            lockedTitle: "Your garage is locked",
            lockedHint: "Log in to open your garage and save vehicles that fit your search.",
            loginCta: "Log in",
            emptyTitle: "No vehicles yet",
            emptyHint: "Add a vehicle to see parts that fit.",
            viewAll: "View garage",
            searchPartsTitle: "Search parts for"
        }
    },
    hero: {
        titleStart: "Find Any Part",
        titleHighlight: "Instantly.",
        suggestionPrefix: "Try,",
        suggestionExample: "Brake pads for Audi A4 2019"
    },
    search: {
        placeholder: "Search by part name, part number, VIN...",
        placeholderCustom: "Search by Part name, Part number VIN, or problem...",
        placeholders: {
            PART: "Enter part number...",
            VIN: "Enter vehicle identification number (VIN)...",
            SMART: "Describe the part or problem in plain English...",
            BULK: "Search multiple part numbers separated by commas..."
        },
        suggestions: {
            PART: "51277162, 0 001 107 405",
            VIN: "WBA3B1C51EK132693",
            SMART: "Brake pads for Audi A4 2019",
            BULK: "Click the plus button to insert your document"
        },
        uploadPhoto: "Or upload a photo",
        clear: "Clear",
        voiceSearch: "Voice Search",
        imageSearch: "Image Search",
        bulkUpload: "Upload PDF or Excel",
        validation: {
            vinLength: "A VIN has exactly 17 characters — you've entered {count}.",
            vinChars: "VINs use only letters and digits, and never I, O or Q.",
            vinFormat: "That doesn't look like a valid VIN — double-check it against your registration document.",
            partFormat: "That doesn't look like a part number — enter the code itself, e.g. 51277162 or 0 001 107 405."
        }
    },
    searchDropdown: {
        popularSearches: "Popular searches",
        searchSuggestions: "Search suggestions",
        popularItems: ["Oil Filter", "Option 2", "Option 3", "Option 4"],
        suggestionItems: ["Audi Oil Filter", "Option 2", "Option 3", "Option 4"],
        cantFind: "Cant find what you are looking for?",
        assistant: "Assistant"
    },
    categoryBar: {
        titleStart: "Search by ",
        titleHighlight: "Category",
        viewAll: "View All",
        toggleGarage: "For my vehicles",
        toggleAll: "All categories",
        fitsVehicles: (count: number) => `Fits ${count} of your vehicles`,
        degradedNote: "Live fitment unavailable",
        emptyGarage: "No categories match your garage vehicles yet",
        categories: [
            { name: "Filters" },
            { name: "Bearings" },
            { name: "Brake System" },
            { name: "Engine" },
            { name: "Clutch System" }
        ]
    },
    categoryParts: {
        inStockSuffix: (count: number) => `${count} in stock`,
        sortLabel: "Sort",
        sortBest: "Best Match",
        sortPriceAsc: "Price: Low to High",
        sortPriceDesc: "Price: High to Low",
        includeOutOfStock: "Include out of stock",
        filterBar: {
            all: "All parts",
            fitting: "Fits my vehicles"
        },
        fitsPrefix: "Fits",
        estimatedFit: "Estimated fit — verified fitment is coming soon. Double-check compatibility on the part page.",
        empty: {
            filtered: "No parts match this filter.",
            clearFilters: "Clear filters",
            category: "This category has no parts yet.",
            browseAll: "Browse all categories"
        },
        error: {
            title: "Couldn't load parts.",
            retry: "Retry"
        }
    },
    categoriesIndex: {
        title: "All Categories",
        empty: "No categories are available right now.",
        error: {
            title: "Couldn't load categories.",
            retry: "Retry"
        }
    },
    vehicleSearch: {
        titleStart: "Search by ",
        titleHighlight: "Vehicle",
        placeholders: {
            make: "Vehicle Make",
            model: "Model Line",
            year: "Year",
            modification: "Modification"
        }
    },
    categories: [
        "Brakes & Rotors", "Engine Parts", "Suspension",
        "Exhaust Systems", "Electrical", "Body Parts",
        "Interior", "Wheels & Tires", "Oils & Fluids", "Accessories"
    ],
    carousel: {
        title: "Lorem Ipsum", // As per code, though user might want to change
        items: [
            { title: "Engine" },
            { title: "Brakes" },
            { title: "Tires" },
            { title: "Exhaust" },
            { title: "Interior" },
            { title: "Suspension" },
            { title: "Electrical" }
        ]
    },
    brandSection: {
        titleStart: "Vehicle ",
        titleHighlight: "Brands",
        viewAll: "View All",
        brands: ['Audi', 'Honda', 'Toyota', 'BMW', 'Ford']
    },
    productDetails: {
        chips: {
            suggest: "PartLogiQ Suggest"
        },
        labels: {
            partNumber: "Part Number:",
            category: "Category:",
            brand: "Brand:",
            type: "Type:"
        },
        kit: {
            prefix: "Part of the",
            linkLabel: "View Full Kit"
        },
        stats: {
            availability: "Availability",
            inStock: "Instock",
            onRequest: "On request",
            moq: "MOQ",
            moqValue: "1 Unit",
            warranty: "Warranty",
            warrantyValue: "6 Months",
            delivery: "Delivery",
            deliveryValue: "2–4 Days"
        },
        price: {
            onRequest: "Price on request"
        },
        actions: {
            addToCart: "Add to Cart",
            requestQuote: "Request Quote",
            favorite: "Save to favorites"
        },
        fitment: {
            heading: "Check if this fits my vehicle",
            tabs: {
                smart: "Smart Search",
                vin: "Search by VIN"
            },
            placeholders: {
                smart: "e.g. Toyota Innova Hycross 2022",
                vin: "Enter 17-character VIN"
            },
            fits: "Fits your",
            noFit: "May not fit your",
            unknown: "We couldn't identify that vehicle",
            searchLink: "Search parts for this vehicle",
            submit: "Check fitment"
        },
        compatiblePanel: {
            title: "Compatible Vehicles",
            checkCta: "Check Compatibility",
            more: "more"
        },
        specsPanel: {
            title: "OEM Technical Specifications",
            oeRefs: "OE References"
        },
        related: {
            title: "Related Products",
            matchSuffix: "% Match"
        },
        toast: {
            addedTitle: "Added to cart"
        },
        loading: "Loading product",
        errors: {
            notFound: "Product not found",
            loadFailed: "Failed to load product details.",
            back: "Back to results"
        }
    },
    cart: {
        title: "Cart",
        itemsCount: "Items",
        steps: ["Cart", "Sign in", "Delivery Info", "Invoice", "Payment"],
        columns: {
            product: "Product",
            quantity: "Quantity",
            totalPrice: "Total Price"
        },
        empty: {
            // NOTE: legacy copy moved verbatim ("current" typo preserved intentionally).
            message: "Your cart is current empty.",
            continueShopping: "CONTINUE SHOPPING"
        },
        item: {
            brandLabel: "Brand:",
            priceLabel: "Price:",
            priceUnavailable: "Price: Not available",
            oosBadge: "Out of Stock",
            decrease: "Decrease quantity",
            increase: "Increase quantity",
            save: "Save for later",
            remove: "Remove item"
        },
        oos: {
            dividerLabel: "OUT OF STOCK ITEMS",
            banner: "These items are currently unavailable for checkout. Use Request for Quote to get pricing or availability updates.",
            allOosWarning: "All items in your cart are out of stock. Request a quote or remove them to proceed."
        },
        summary: {
            title: "Order Summary",
            subtotal: "Sub Total:",
            deliveryFee: "Delivery fee:",
            total: "Total",
            checkout: "CHECKOUT",
            item: "item",
            items: "items",
            or: "or",
            requestQuote: "REQUEST FOR QUOTE"
        },
        locked: {
            title: "Shopping Cart Locked",
            body: "You must be logged in to view your items, configure delivery information, and complete checkout.",
            goHome: "Go Home",
            logIn: "Log in"
        },
        stockModal: {
            title: "Available Quantity Exceeded",
            acceptHint: "Accept to move this item to Out of Stock for a quote request, or cancel to keep",
            inYourCart: "in your cart.",
            requestedPrefix: "You requested",
            unit: "unit",
            units: "units",
            butOnly: "but only",
            isAvailable: "is currently available.",
            areAvailable: "are currently available.",
            cancel: "Cancel",
            accept: "Accept"
        },
        quoteModal: {
            successTitle: "Quote Requested!",
            successBody: "Your quote has been generated successfully. The quote details along with pricing will be sent to your registered email.",
            inboxHint: "Check your inbox shortly",
            gotIt: "Got it",
            failTitle: "Quote Request Failed",
            failFallback: "Something went wrong while processing your quote request.",
            networkFallback: "Network error. Please check your connection and try again.",
            close: "Close",
            retry: "Retry"
        }
    },
    searchResults: {
        breadcrumbs: {
            home: "Home",
            vehicles: "Vehicles",
            parts: "Parts",
            search: "Search"
        },
        titles: {
            vin: 'Vehicle Match for VIN: {query}',
            part: 'Results for Part: {query}',
            results: 'Search Results for "{query}"'
        },
        filters: {
            origin: "Origin",
            vehicleDetails: "Vehicle details",
            brand: "Brand",
            category: "Category",
            price: "Price",
            type: "Type",
            allCategories: "All Categories",
            clearFilters: "Clear Filters",
            labels: {
                modelLine: "Model Line",
                year: "Year",
                modification: "Modification"
            }
        },
        noResults: {
            title: 'No Results Found',
            desc: 'We couldn\'t find any matches for "{query}". Try checking the part number or using more general keywords.',
            multiVinNotSupported: 'Multiple VIN search is not supported at this time. Please search for a single VIN.'
        },
        sessionEnded: {
            title: "We couldn't find a match",
            desc: "We tried several rounds but couldn't pin down what you're looking for. Please start a new search.",
            assistFailed: 'Even our AI assistant couldn\'t identify your vehicle from the details provided.',
            cta: 'Start new search'
        },
        listing: {
            found: "Found {count} matching parts",
            sortLabel: "Sort",
            sortBest: "Best Match",
            sortPriceAsc: "Price: Low to High",
            sortPriceDesc: "Price: High to Low",
            filtersTitle: "Filters",
            availability: "Availability",
            includeOutOfStock: "Include out of stock",
            vehicleMake: "Vehicle Make",
            model: "Model",
            year: "Year",
            productCondition: "Product Condition",
            partType: "Part Type",
            clearAll: "Clear all",
            sections: {
                exact: "Exact Match",
                compatible: "Other Compatible Parts",
                oemEquivalents: "OEM Equivalents",
                aftermarket: "Aftermarket Alternatives"
            },
            pills: {
                suggest: "PartLogiQ Suggest",
                exact: "Exact Match"
            },
            addToCart: "Add to Cart",
            quoteOnRequest: "Quote on request",
            priceOnRequest: "Price on request",
            availableOnRequest: "Available on request",
            addedToCart: "{title} has been added to your cart.",
            addedOosHint: "Request a quote from your cart to get pricing.",
            filteredOut: "No parts in this section match your filters.",
            emptyImage: "No image",
            partNumberLabel: "Part Number:",
            typeLabel: "Type:",
            availabilityLabel: "Availability",
            guidedSearchTitle: "Search parts for your vehicle",
            guidedSearchPlaceholder: "Eg: Brake pads, 90915-YZZF2, Cooling system...",
            guidedPopularTitle: "Popular searches",
            exactVehicleMatch: "Exact Vehicle Match"
        },
        vehicleCarousel: {
            title: "Vehicle Match",
            titleMultiple: "Vehicle Matches ({count})",
            hintSingle: "Your identified vehicle",
            hintMultiple: "Scroll to switch · The front card is your selection",
            exactMatch: "Exact Match",
            vin: "VIN:",
            engine: "Engine:",
            years: "Years:"
        },
        clarification: {
            title: "Extra details needed",
            pleaseProvide: "Please provide:",
            suggestions: "Quick suggestions"
        },
        guidedFallback: {
            title: "What part are you looking for?",
            desc: "Our AI image recognition engine is currently under development. In the meantime, let's narrow it down together using your vehicle details.",
            placeholder: "e.g., Brake Pads, Starter Motor...",
            orCategory: "Or select a category"
        },
        productCard: {
            guaranteed: "Guaranteed to Fit",
            universal: "Universal Fit",
            partNo: "Part No:",
            type: "Type:",
            brand: "Brand:",
            addToCart: "Add to Cart",
            unknownTitle: "Unknown Title",
            oemGenuine: "OEM Genuine"
        },
        controls: {
            sortBy: "Sort by",
            totalParts: "Total {count} {type}",
            typeCompatible: "compatible parts",
            typeParts: "parts"
        },
        sectionTitle: "Oil filter"
    },
    actionBanners: {
        vin: {
            title: 'Identify by VIN',
            desc: 'Scan your VIN barcode to find perfect-fit parts for your exact model and trim.',
            button: 'Scan VIN'
        },
        ai: {
            title: 'Smart AI Search',
            desc: "Just describe the problem or the part you need in plain English. We'll handle the rest.",
            button: 'Try AI Search'
        }
    },
    footer: {
        company: "PartLogiq",
        tagline: "The world's most advanced AI-powered spare parts identification and supply platform. Find exactly what fits, every time.",
        copyright: "© 2026 PartLogiq. All rights reserved.",
        sections: [
            {
                title: 'Shop',
                links: [
                    { label: 'Browse Parts', href: '/search' },
                    { label: 'Featured Categories', href: '#' },
                    { label: 'New Arrivals', href: '#' },
                    { label: 'Direct VIN Search', href: '/search?mode=vin' },
                ]
            },
            {
                title: 'Support',
                links: [
                    { label: 'Help Center', href: '#' },
                    { label: 'Order Status', href: '#' },
                    { label: 'Shipping & Returns', href: '#' },
                    { label: 'Contact Us', href: '#' },
                ]
            },
            {
                title: 'Legal',
                links: [
                    { label: 'Privacy Policy', href: '#' },
                    { label: 'Terms of Service', href: '#' },
                    { label: 'Cookie Policy', href: '#' },
                    { label: 'Sitemap', href: '#' },
                ]
            }
        ]
    },
    refinementModal: {
        title: "Search - Filters",
        categoryHeading: "Select a part category to continue",
        vehicleLineHeading: "Select the required vehicle line",
        vehicleLineHeadingWithCount: (count: number) => `Select the required vehicle line(${count})`,
        yearHeadingWithCount: (count: number) => `Select vehicle year(${count})`,
        modificationHeadingWithCount: (count: number) => `Select vehicle modification(${count})`,
        selectedFilters: (count: number) => `Selected Filters (${count})`,
        buttons: {
            cancel: "Cancel",
            apply: "Apply"
        }
    },
    orderConfirmed: {
        thanks: "Thanks for your order!",
        confirmed: "Your order is confirmed.",
        update: "We will update you when it is ready to roll your way.",
        viewDetails: "You can view your order details below",
        viewOrderButton: "View our order",
        orderNumber: "Order Number",
        orderDate: "Order date:",
        shippingDetail: "Shipping Detail:",
        email: "Email:",
        subtotal: "Subtotal",
        shipping: "Shipping",
        total: "Total",
        footerNote: "Thank you for choosing us for your repair needs. If you need any guidance or support along the way, we're just a click away.",
        steps: {
            confirmed: "Confirmed",
            inTransit: "In Transit",
            delivered: "Delivered"
        }
    },
    auth: {
        customerLogin: {
            title: "Welcome Back",
            subtitle: "Login to find parts for your vehicle",
            emailLabel: "Email",
            emailPlaceholder: "",
            passwordLabel: "Password",
            passwordPlaceholder: "",
            rememberMe: "Remember me",
            forgotPassword: "Forgot your password?",
            submitButton: "Login",
            noAccount: "Don't have an account?",
            registerLink: "Register",
            supplierPrompt: "Are you a supplier?",
            supplierLink: "Go to Supplier Portal"
        },
        customerRegister: {
            title: "Create your account",
            subtitle: "Find parts faster and track your orders",
            fullNameLabel: "Full Name",
            fullNamePlaceholder: "",
            emailLabel: "Email",
            emailPlaceholder: "",
            passwordLabel: "Password",
            passwordPlaceholder: "",
            confirmPasswordLabel: "Confirm Password",
            confirmPasswordPlaceholder: "",
            agreeTerms: "I agree to Terms & Conditions",
            submitButton: "Create Account",
            alreadyHaveAccount: "Already have an account?",
            loginLink: "Login"
        },
        supplierLogin: {
            title: "Supplier Portal",
            subtitle: "Login to manage inventory and orders",
            emailLabel: "Business Email",
            emailPlaceholder: "",
            passwordLabel: "Password",
            passwordPlaceholder: "",
            rememberMe: "Remember me",
            forgotPassword: "Forgot your password?",
            submitButton: "Supplier Login",
            noAccount: "New supplier?",
            registerLink: "Register your shop",
            customerPrompt: "Looking to buy parts?",
            customerLink: "Customer Login"
        },
        supplierRegister: {
            title: "Register your shop",
            subtitle: "Join our supplier network and sell auto parts",
            businessNameLabel: "Business Name",
            businessNamePlaceholder: "",
            contactPersonLabel: "Contact Person",
            contactPersonPlaceholder: "",
            emailLabel: "Business Email",
            emailPlaceholder: "",
            phoneLabel: "Phone Number",
            phonePlaceholder: "",
            passwordLabel: "Password",
            passwordPlaceholder: "",
            confirmPasswordLabel: "Confirm Password",
            confirmPasswordPlaceholder: "",
            businessAddressLabel: "Business Address",
            businessAddressPlaceholder: "",
            agreeTerms: "I agree to Supplier Terms & Conditions",
            submitButton: "Submit Registration",
            alreadyHaveAccount: "Already registered?",
            loginLink: "Supplier Login"
        },
        adminLogin: {
            title: "Admin Portal",
            subtitle: "Login to dashboard",
            emailLabel: "Admin Email",
            emailPlaceholder: "",
            passwordLabel: "Password",
            passwordPlaceholder: "",
            rememberMe: "Remember me",
            forgotPassword: "Forgot your password?",
            submitButton: "Admin Login",
            customerPrompt: "Go back to Customer",
            customerLink: "Customer Portal"
        },
        shell: {
            headline: "Find parts that fit. First time.",
            tagline: "India's AI-powered marketplace for genuine automotive parts.",
            stats: [
                { value: "500K+", label: "Parts catalogued" },
                { value: "VIN", label: "Verified fitment" },
                { value: "2–4 days", label: "Doorstep delivery" }
            ],
            supplierEyebrow: "Supplier portal",
            adminEyebrow: "Admin console"
        },
        forgotPassword: {
  title: 'Forgot your password?',
  subtitle: 'Enter your email and we\'ll send you a reset link.',
  emailLabel: 'Email',
  submitButton: 'Send reset link',
  sentFallback: 'If an account exists for that email, a reset link has been sent.',
  rememberPrompt: 'Remembered it?',
  loginLink: 'Back to login',
},
resetPassword: {
  title: 'Set a new password',
  subtitle: 'Choose a strong password you haven\'t used before.',
  newPasswordLabel: 'New password',
  confirmPasswordLabel: 'Confirm password',
  submitButton: 'Reset password',
  doneMessage: 'Your password has been reset. Redirecting to login…',
  invalidLink: 'This reset link is invalid or missing. Please request a new one.',
  rememberPrompt: 'Remembered it?',
  loginLink: 'Back to login',
},
    },
    supplierDashboard: {
        sidebar: {
            dashboard: "Dashboard",
            visitStore: "Visit Store",
            delivery: "Delivery",
            orders: "Orders",
            products: "Products",
            addProduct: "Add New Product",
            allProduct: "All Product",
            catalogs: "Product Catalogs",
            bulkUpload: "Bulk Item Upload",
            messages: "Messages",
            withdraw: "Withdraw",
            settings: "Settings",
            earnings: "Total Earnings",
            profile: "Edit Profile",
            logout: "Logout"
        },
        overview: {
            title: "Overview",
            stats: {
                totalSales: "Total Sales",
                activeProducts: "Active Products",
                pendingOrders: "Pending Orders"
            }
        },
        products: {
            title: "All Products",
            addNew: "Add New Product",
            table: {
                name: "Product Name",
                price: "Price",
                stock: "Stock",
                status: "Status",
                actions: "Actions"
            }
        },
        addProduct: {
            title: "Add New Product",
            form: {
                name: "Product Name",
                category: "Category",
                description: "Description",
                price: "Price ($)",
                stock: "Stock Quantity",
                type: "Product Type",
                images: "Product Images",
                uploadHint: "Upload up to 4 images",
                uploadFormats: "PNG, JPG, max 5MB ea.",
                cancel: "Cancel",
                submit: "Create Product"
            }
        },
        catalogs: {
            title: "Product Catalogs",
            table: {
                name: "Name",
                type: "Type",
                price: "Price",
                actions: "Actions"
            }
        },
        bulkUpload: {
            title: "Bulk Upload",
            description: "Update a group of Products Using the Provided Sample CSV",
            download: "Download Sample CSV",
            uploadHint: "Choose the file",
            uploadFormats: "Only CSV format allowed, no more than 500 rows",
            submit: "Start Import"
        },
        editProfile: {
            title: "Edit Profile",
            verify: "Verify Your Account",
            form: {
                businessName: "Business Name",
                ownerName: "Owner Name",
                email: "Business Email",
                phone: "Phone Number",
                regNumber: "Registration Number",
                address: "Business Address",
                save: "Save"
            }
        }
    },
    account: {
        quotes: {
            title: "Quotes / RFQs",
            tabs: { all: "All", inStock: "In Stock", outOfStock: "Out of Stock" },
            empty: {
                title: "No Quotes found",
                all: "You have not requested any manual quotes yet.",
                inStock: "No in-stock quotes here.",
                outOfStock: "No out-of-stock quotes here."
            },
            table: {
                quoteNumber: "Quote Number",
                totalAmount: "Total Amount",
                status: "Status",
                date: "Date",
                action: "Action"
            },
            viewDetails: "View Details",
            hideDetails: "Hide Details",
            notifications: {
                itemsAddedTitle: "Items added to cart",
                itemsAddedMessage: (count: number, quoteNumber: string) =>
                    `${count} item${count === 1 ? '' : 's'} from quote ${quoteNumber} added.`,
                cartErrorTitle: "Could not add items to cart",
                unexpectedError: "Unexpected error",
                noItemsTitle: "No items to purchase",
                noItemsMessage: "This quote has no line items."
            },
            details: {
                quoteInformation: "Quote Information",
                fields: {
                    status: "Status",
                    scenario: "Scenario",
                    created: "Created",
                    expires: "Expires",
                    delivered: "Delivered",
                    notification: "Notification"
                },
                lineItems: "Line Items",
                itemCount: (count: number) => `${count} item${count === 1 ? '' : 's'}`,
                lineTable: {
                    partNumber: "Part Number",
                    partName: "Part Name",
                    brand: "Brand",
                    qty: "Qty",
                    finalPrice: "Final Price",
                    price: "Price",
                    supplier: "Supplier",
                    subtotal: "Subtotal"
                },
                finalPricing: "Final Pricing",
                selectedSupplier: "Selected Supplier",
                selectedSuppliers: "Selected Suppliers",
                totalQuantity: "Total Quantity",
                units: (count: number) => `${count} units`,
                totalValue: "Total Value",
                quoteSummary: "Quote Summary",
                subtotal: "Subtotal",
                pendingPricing: "Pending pricing",
                grandTotal: "Grand Total",
                adminNoteTitle: "Note from PartLogiQ",
                inStockTitle: "These items are in stock",
                inStockMessage: "Add them to your cart to complete the purchase.",
                goToCart: "Go to Cart",
                buyNow: "Buy Now"
            }
        },
        overview: {
            title: "Account",
            editProfile: "Edit Profile",
            cards: {
                orders: { title: "Orders", desc: "Check your order status" },
                garage: { title: "My Garage", desc: "View saved vehicles and add more" },
                savedParts: { title: "Saved Parts", desc: "Affiliate Bonus" },
                savedCards: { title: "Saved Cards", desc: "Save your card for faster checkouts" },
                wallets: { title: "Wallets/BNPL", desc: "View your saved wallets and BNPL" },
                addresses: { title: "Addresses", desc: "Saved addresses for a hassle-free checkout" },
                profile: { title: "Profile Details", desc: "Change your profile details" }
            }
        },
        profile: {
            notify: {
                successTitle: "Success",
                successMessage: "Profile updated successfully!",
                errorTitle: "Error",
                errorFallback: "Error updating profile"
            },
            view: {
                title: "Profile",
                nameLabel: "Name",
                mobileLabel: "Mobile Number",
                emailLabel: "Email ID",
                dobLabel: "Date of Birth",
                genderLabel: "Gender",
                altMobileLabel: "Alternate Mobile",
                nameFallback: "Full Name",
                mobileFallback: "Mobile Number",
                emailFallback: "Email ID",
                notAdded: "- Not added -",
                addCta: "Add Profile Information"
            },
            password: {
                title: "Reset Password",
                cardTitle: "Change Password",
                oldLabel: "Old Password",
                newLabel: "New Password",
                confirmLabel: "Confirm New Password",
                updateCta: "Update Password",
                backCta: "Back to Profile"
            },
            edit: {
                title: "Edit Profile",
                changePasswordCta: "Change Password",
                userNameLabel: "User Name",
                emailLabel: "Email",
                phoneLabel: "Phone Number",
                faxLabel: "Fax",
                countryLabel: "Select Country",
                stateLabel: "Select State",
                cityLabel: "Select City",
                codeLabel: "Code",
                addressLabel: "Address",
                statePlaceholder: "State",
                cityPlaceholder: "City",
                codePlaceholder: "1231",
                addressPlaceholder: "Test Address",
                submitCta: "Update Profile Information",
                uploadCta: "Upload Picture",
                countries: ["Saudi Arabia", "UAE", "USA"],
                states: ["State 1", "State 2"],
                cities: ["City 1", "City 2"]
            }
        },
        returns: {
            title: "Returns & Refunds",
            empty: "No returns or refunds found.",
            orderIdLabel: "Order ID",
            refundStatusLabel: "Refund Status",
            refundAmountLabel: "Refund Amount",
            processingFallback: "Processing Refund",
            statusUnavailable: "Status Unavailable",
            detailsTitle: "Refund Details",
            statusLabel: "Status",
            statusFallback: "Initiated",
            paymentIdLabel: "Payment ID / Refund ID",
            paymentIdFallback: "N/A",
            amountLabel: "Amount",
            processedAtLabel: "Processed At",
            processedAtFallback: "Pending"
        },
        tracking: {
            title: "Track Your Order",
            subtitle: "Have an order? Want to know where your order is now?",
            promptTitle: "Enter Your Order Number",
            inputLabel: "Order number",
            inputPlaceholder: "Your Order Number",
            viewCta: "View Tracking",
            backCta: "Back to Search",
            expectedPrefix: "Order expected arrival",
            activityTitle: "Order Activity",
            // Static demo content (no tracking API yet) — moved verbatim.
            mock: {
                orderNumber: "#96459761",
                meta: "4 Products  •  Order Placed in 02 Mar, 2026 at 7:32 PM",
                total: "$1199.00",
                expectedAt: "04 Mar, 2026 at 11:00 AM",
                steps: ["Order Placed", "Packaging", "On The Road", "Delivered"],
                activity: [
                    { text: "Your order has been delivered. Thank you for shopping at PartLogiQ!", time: "04 Mar, 2026 at 7:32 PM", tone: "success" },
                    { text: "Our delivery man has picked-up your order for delivery.", time: "03 Mar, 2026 at 2:00 PM", tone: "info" },
                    { text: "Your order has reached at Name hub.", time: "03 Mar, 2026 at 8:00 AM", tone: "info" },
                    { text: "Your order on the way to (Name) hub.", time: "03 Mar, 2026 at 5:32 AM", tone: "info" },
                    { text: "Your order is successfully verified.", time: "02 Mar, 2026 at 7:32 PM", tone: "success" },
                    { text: "Your order has been confirmed.", time: "02 Mar, 2026 at 2:61 PM", tone: "info" }
                ]
            }
        },
        addresses: {
            title: "My Addresses",
            addCta: "Add Address",
            empty: "No addresses found. Add a new address to get started.",
            table: {
                name: "Name",
                address: "Address",
                phone: "Phone",
                actions: "Actions"
            },
            primaryBadge: "Primary",
            phoneFallback: "N/A",
            editAction: "Edit",
            deleteAction: "Delete",
            setDefaultAction: 'Set as default',
            confirmDelete: "Are you sure you want to delete this address?",
            errors: {
                title: "Error",
                save: "Failed to save address",
                delete: "Failed to delete address"
            },
            form: {
                editTitle: "Edit Address",
                addTitle: "Add New Address",
                fullNameLabel: "Full Name",
                fullNamePlaceholder: "John Doe",
                line1Label: "Address Line 1",
                line1Placeholder: "Street, house no.",
                line2Label: "Address Line 2",
                line2Placeholder: "Apartment, suite, etc. (optional)",
                cityLabel: "City",
                cityPlaceholder: "Mumbai",
                stateLabel: "State",
                statePlaceholder: "Maharashtra",
                postalCodeLabel: "Postal Code",
                postalCodePlaceholder: "400001",
                countryLabel: "Country",
                countryPlaceholder: "India",
                phoneLabel: "Phone Number",
                phonePlaceholder: "+91 9876543210",
                cancel: "Cancel",
                saveCta: "Save Changes",
                addCta: "Add Address"
            }
        },
        garage: {
            title: "My Garage",
            empty: "No vehicles in your garage yet.",
            addCta: "Add New Vehicle",
            deleteAria: "Delete vehicle",
            specs: {
                brand: "Brand:",
                make: "Make:",
                model: "Model:",
                year: "Year:",
                vin: "VIN:"
            },
            confirmDelete: "Are you sure you want to delete this vehicle?",
            errors: {
                title: "Error",
                delete: "Error deleting vehicle",
                addFallback: "Error adding vehicle",
                vinDuplicate: "This VIN number is already added to your garage."
            },
            form: {
                title: "Add New Vehicle",
                brandLabel: "Brand",
                brandPlaceholder: "e.g. Toyota",
                makeLabel: "Make",
                makePlaceholder: "e.g. Camry",
                modelLabel: "Model",
                modelPlaceholder: "e.g. XLE",
                yearLabel: "Year",
                yearPlaceholder: "2022",
                vinLabel: "VIN Number",
                vinPlaceholder: "17-digit VIN",
                fuelLabel: "Fuel Type",
                saveCta: "Save Vehicle"
            },
            verification: {
                VIN_VERIFIED: "VIN verified",
                CATALOG_MATCHED: "Catalog matched",
                MISMATCH: "Details don't match — review",
                UNVERIFIED: "Unverified",
                PENDING: "Verification pending",
                verifyNowCta: "Verify now"
            },
            card: {
                searchPartsCta: "Search parts for this vehicle",
                specs: {
                    make: "Make:",
                    model: "Model:",
                    variant: "Variant:",
                    year: "Year:",
                    vin: "VIN:",
                    fuel: "Fuel:"
                }
            },
            addFlow: {
                title: "Add a Vehicle",
                method: {
                    prompt: "How would you like to add your vehicle?",
                    vinTitle: "I know my VIN",
                    vinHint: "Fastest — we decode the exact vehicle from the 17-character VIN.",
                    resolveTitle: "Find by make & model",
                    resolveHint: "Type your vehicle and pick the exact version.",
                    manualTitle: "Enter details manually",
                    manualHint: "Can't find it? Save the details as typed."
                },
                vin: {
                    label: "VIN",
                    placeholder: "17-character VIN",
                    searching: "Decoding VIN…",
                    pickPrompt: "Select your exact vehicle",
                    invalid: "That VIN is not valid — check the 17 characters and try again.",
                    noMatch: "We couldn't find a vehicle for this VIN yet.",
                    noMatchHint: "You can still add it — try make & model, or enter the details manually. The VIN stays attached.",
                    tryResolveCta: "Find by make & model",
                    tryManualCta: "Enter manually"
                },
                resolve: {
                    label: "Your vehicle",
                    placeholder: "e.g. 2018 Hyundai Sonata 2.4",
                    searching: "Looking up your vehicle…",
                    pickPrompt: "Which version of your vehicle?",
                    confirmPrompt: "Is this your vehicle?",
                    yearOutOfRange: "That model wasn't made in the year you entered.",
                    yearRangeHint: "Production years: {from}–{to}.",
                    noMatch: "We couldn't match that to our catalog.",
                    manualCta: "Enter details manually instead"
                },
                manual: {
                    makeLabel: "Make",
                    makePlaceholder: "e.g. Toyota",
                    modelLabel: "Model",
                    modelPlaceholder: "e.g. Camry",
                    variantLabel: "Variant / Trim (optional)",
                    variantPlaceholder: "e.g. 2.5 XLE",
                    yearLabel: "Year",
                    yearPlaceholder: "2022",
                    vinLabel: "VIN (optional)",
                    vinPlaceholder: "17-character VIN",
                    fuelLabel: "Fuel Type",
                    fuelUnknown: "Not sure",
                    makeRequired: "Enter the vehicle make.",
                    modelRequired: "Enter the vehicle model.",
                    yearRequired: "Enter the model year.",
                    yearInvalid: "Enter a valid year.",
                    vinInvalid: "That VIN is not valid — check the 17 characters."
                },
                confirm: {
                    title: "Confirm your vehicle",
                    vinAttachLabel: "VIN (optional)",
                    vinAttachHint: "Attach the VIN so we can verify the exact vehicle.",
                    mismatchWarning: "These details don't fully match what we decoded from the VIN. You can still save — the vehicle will be flagged for review.",
                    unverifiedNote: "This vehicle can't be verified against our catalog yet. You can still save it.",
                    saveCta: "Add to Garage",
                    backCta: "Back"
                },
                errors: {
                    duplicate: "This vehicle is already in your garage.",
                    vinDuplicate: "This VIN is already in your garage.",
                    addFallback: "Error adding vehicle"
                }
            }
        },
        nav: {
            title: "Account",
            overview: "Overview",
            orders: "Orders",
            allOrders: "All Orders",
            trackOrders: "Track Orders",
            returns: "Returns & Refunds",
            quotes: "Quotes / RFQs",
            accountGroup: "Account",
            profile: "Profile",
            savedCards: "Saved Cards",
            wallets: "Wallets/BNPL",
            addresses: "Addresses",
            editProfile: "Edit Profile",
            resetPassword: "Reset Password",
            garage: "My Garage",
            legal: "Legal",
            logout: "Logout"
        },
        // Legacy OrdersList copy moved verbatim — typos ("Issues", trailing "..")
        // and literal glyphs ("✓", "●") preserved intentionally.
        orders: {
            title: "All Orders",
            searchLabel: "Search",
            searchPlaceholder: "Search order ID, parts, or part number..",
            filters: {
                garagePlaceholder: "Filter by Garage",
                allVehicles: "All Vehicles",
                datePlaceholder: "Date",
                dateOptions: ["Last 30 Days", "Last 6 Months", "2026"],
                statusPlaceholder: "Status",
                statusOptions: ["Delivered", "In Progress", "Cancelled"]
            },
            empty: "No orders found.",
            row: {
                orderId: "Order ID",
                datePlaced: "Date placed",
                status: "Status",
                totalAmount: "Total amount",
                dateFallback: "N/A",
                productsSuffix: "Products",
                viewDetails: "View Details",
                returnOrder: "Return Order",
                cancelOrder: "Cancel Order"
            },
            item: {
                imagePlaceholder: "Image",
                unknownTitle: "Unknown Part Title",
                fitsPrefix: "- Fits",
                partNoLabel: "Part No:",
                partNoFallback: "—",
                qtyLabel: "Qty:",
                shippingMethod: "Shipping Method: Standard",
                eachSuffix: "each",
                deliveredBadge: "✓ Delivered",
                inProgressBadge: "● In Progress",
                deliveredOnPrefix: "Delivered on",
                deliveredOnFallback: "recent",
                expectedDelivery: "Expected delivery on update",
                viewProduct: "View product",
                buyAgain: "Buy again",
                cancelItem: "Cancel Item"
            },
            successModal: {
                title: "Status Update",
                close: "Close"
            },
            notifications: {
                errorTitle: "Error",
                errorMessage: "Something went wrong. Please try again."
            },
            cancel: {
                title: "Cancel Order",
                confirmPrompt: "Are you sure you want to cancel?",
                table: {
                    productId: "Product ID",
                    total: "Total",
                    orderNumber: "Order Number",
                    returnTerm: "Return Term"
                },
                orderNumberFallback: "#N/A",
                returnTermValue: "Mar 17, 2026",
                reasonLabel: "Select a reason (Optional)",
                reasons: [
                    "Ordered by mistake",
                    "Found cheaper elsewhere",
                    "Wrong part selected",
                    "Delivery taking too long"
                ],
                refundHeading: "Refund Will be Issues to:",
                refundNote: "(Details depending on the payment method)",
                keepOrder: "Keep Order",
                confirmCancel: "Confirm Cancel",
                successMessage: "Order has been successfully cancelled and payment reverse has been initiated."
            },
            returnWizard: {
                title: "Return Items",
                steps: ["Your details", "Reason for Return", "Payment Reimbursement", "Review & Submit"],
                productFallback: "Product Item",
                orderNumberFallback: "#N/A",
                dateFallback: "Mar 17, 2026",
                selectProducts: {
                    prompt: "Select product(s) you want to return:",
                    table: {
                        product: "Product",
                        orderNumber: "Order Number",
                        returnTerm: "Return Term"
                    }
                },
                reason: {
                    promptPrefix: "Select the reason for your",
                    promptReturn: "return",
                    promptRefund: "refund",
                    helper: "To help us process your request quickly, please answer the following questions.",
                    conditionLabel: "What is the product's current condition?",
                    conditionOptions: [
                        { value: "sealed", label: "I would like to return a sealed product." },
                        { value: "mistake", label: "I want to return an item ordered by mistake." },
                        { value: "defective", label: "The product is defective or damaged." },
                        { value: "unsealed", label: "I wish to return an unsealed but functional product." },
                        { value: "opened", label: "Opened but not installed" }
                    ],
                    reasonLabel: "What is the primary reason for returning the product?",
                    reasonOptions: [
                        { value: "fit", label: "The part doesn't fit my vehicle" },
                        { value: "damaged", label: "Damaged product" },
                        { value: "wrong_item", label: "Wrong item received" },
                        { value: "not_needed", label: "This part is not needed anymore" },
                        { value: "missing", label: "Missing parts" }
                    ]
                },
                payment: {
                    prompt: "Choose the method for receiving payment",
                    options: [
                        { value: "voucher", label: "I would like a voucher", desc: "Receive an instant voucher to use on new orders." },
                        { value: "refund", label: "I want a refund", desc: "We will process your refund, which may take up to 7 business days." },
                        { value: "replacement", label: "I would like a replacement product", desc: "We will replace your product with a new one." }
                    ]
                },
                review: {
                    prompt: "Review your return request",
                    conditionLabel: "Current state of the product:",
                    conditionFallback: "Sealed product",
                    reasonLabel: "Main reason for returning the product:",
                    reasonFallback: "Ordered by mistake",
                    shippingLabel: "Method for returning the product:",
                    shippingValue: "Standard Shipping",
                    paymentLabel: "Method for receiving the product:"
                },
                success: {
                    title: "Your return request has been successfully received.",
                    body: "We are currently reviewing your request to return your items. You can track the progress for updates.",
                    trackCta: "Track Return status"
                },
                previous: "Previous",
                next: "Next",
                submit: "Submit"
            }
        }
    }
};
