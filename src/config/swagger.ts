
import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Brightness Swagger API",
            version: "1.0.0",
            description: "Node.js MongoDB CRUD APIs"
        },
        servers: [
            {
                url: "/"
            }
        ]
    },
    apis: [
        "./src/routes/*.ts",
        "./src/docs/*.ts"
    ]
    
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
