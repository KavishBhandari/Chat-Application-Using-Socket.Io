const testRedisConnection = async (data) => {
    data.pub.ping((err, result) => {
        if (err) {
            console.error('❌ Redis connection error:', err);
        } else {
            console.log('✅ Redis connected successfully:', result);
        }
    });
};

module.exports = testRedisConnection;