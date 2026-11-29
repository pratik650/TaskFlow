from flask import Flask, jsonify

#creating flask application

app = Flask(__name__)

#Healh check API

@app.route("/api/health",methods=["GET"])
def health_check():
    
    return jsonify({
        "status": "healthy",
        "service":"TaskFlow backend"
    }), 200
    
    
if __name__ == "__main__":
    app.run(debug=True, port=5000)