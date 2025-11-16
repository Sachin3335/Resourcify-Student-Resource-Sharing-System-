const { Model, DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const initUser = (sequelize) => {
    class User extends Model {
        static async hashPassword(password) {
            if (!password) throw new Error('Password is required');
            return await bcrypt.hash(password, 10);
        }

        async comparePassword(password) {
            if (!password) throw new Error('Password is required');
            if (!this.password) throw new Error('User has no password set');

            // console.log('Comparing passwords:', {
            //     providedPassword: password,
            //     hashedStoredPassword: this.password,
            //     passwordLength: password.length,
            //     storedPasswordLength: this.password.length
            // });
            
            const result = await bcrypt.compare(password, this.password);

            // console.log('Password comparison result:', result);
            
            return result;
        }

        generateToken() {
            return jwt.sign(
                { id: this.id, email: this.email },
                process.env.JWT_SECRET || 'your-secret-key',
                { expiresIn: '24h' }
            );
        }

        generateAccessToken() {
            const payload = {
                _id: this.id,      // Using _id to match what the middleware expects
                UserName: this.UserName
            };
            console.log('Generating access token for user:', this.id); // Debug log
            return jwt.sign(payload, process.env.accessTokenKey || process.env.JWT_SECRET || 'access-secret', { expiresIn: '1d' });
        }

        generateRefreshToken() {
            const payload = { _id: this.id };

            return jwt.sign(payload, process.env.refreshTokenKey || process.env.JWT_SECRET || 'refresh-secret', { expiresIn: '1h' });
        }
    }

    User.init({
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        UserName: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                len: [8, undefined],
                notNull: {
                    msg: 'Username is required'
                }
            },
            set(value) {
                this.setDataValue('UserName', value.toLowerCase());
            }
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true,
                notNull: {
                    msg: 'Email is required'
                }
            },
            set(value) {
                this.setDataValue('email', value.toLowerCase());
            }
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                len: [8, undefined],
                notNull: {
                    msg: 'Password is required'
                }
            },
            set(value) {
                // Hash the password before saving
                const hashedPassword = bcrypt.hashSync(value, 10);
                console.log('Password being set:', {
                    original: value,
                    hashed: hashedPassword
                });
                this.setDataValue('password', hashedPassword);
            }
        },
        Avatar: {
            type: DataTypes.STRING,
            allowNull: true
        },
        Resource_type: {
            type: DataTypes.STRING,
            allowNull: true
        },
        PublicId: {
            type: DataTypes.STRING,
            allowNull: true
        },
        RefreshToken: {
            type: DataTypes.STRING,
            allowNull: true
        }
    }, {
        sequelize,
        modelName: 'User',
        timestamps: true
    });

    return User;
};

module.exports = initUser;