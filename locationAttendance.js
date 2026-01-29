/******************************
 * LOCATION BASED LOGIN TYPE
 * NO EXISTING CODE MODIFIED
 ******************************/

/* ===== OFFICE LOCATION ===== */
const OFFICE_LOCATION = {
    lat: 13.0827,     // change to your office latitude
    lng: 80.2707,     // change to your office longitude
    radius: 200       // meters
};

/* ===== DISTANCE CALCULATION ===== */
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) ** 2;

    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/* ===== DETECT LOGIN TYPE ===== */
function detectLoginType(callback) {
    if (!navigator.geolocation) {
        callback("Unknown");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        pos => {
            const userLat = pos.coords.latitude;
            const userLng = pos.coords.longitude;

            const distance = calculateDistance(
                userLat,
                userLng,
                OFFICE_LOCATION.lat,
                OFFICE_LOCATION.lng
            );

            callback(
                distance <= OFFICE_LOCATION.radius
                    ? "Office Login"
                    : "Outside Login"
            );
        },
        () => callback("Location Denied")
    );
}

/* =====================================================
   AUTO-INJECT LOGIN TYPE INTO attendanceData
   (NO NEED TO TOUCH YOUR EXISTING SAVE CODE)
===================================================== */
(function () {

    const originalSetItem = localStorage.setItem;

    localStorage.setItem = function (key, value) {

        if (key === "attendanceData") {
            try {
                let data = JSON.parse(value);

                if (Array.isArray(data) && data.length) {
                    const last = data[data.length - 1];

                    if (!last.loginType) {
                        detectLoginType(type => {
                            last.loginType = type;
                            originalSetItem.call(
                                localStorage,
                                key,
                                JSON.stringify(data)
                            );
                        });
                        return;
                    }
                }
            } catch (e) {}
        }

        originalSetItem.call(localStorage, key, value);
    };

})();
