let SECURE_MODE = false;  // default: unsafe mode

module.exports = {
    getSecureMode: () => SECURE_MODE,
    setSecureMode: (value) => {
        SECURE_MODE = value;
    }
};
