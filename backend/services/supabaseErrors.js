function isApiKeyError(error) {
    return /unregistered api key|invalid api key/i.test(error?.message || '');
}

module.exports = { isApiKeyError };
