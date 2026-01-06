import React, { useState, useRef } from "react";
import { DollarSign } from "lucide-react";

const App = () => {
  const [balance, setBalance] = useState(1000);
  const [bet, setBet] = useState(10);
  const [selectedNumbers, setSelectedNumbers] = useState([]);
  const [selectedColor, setSelectedColor] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [ballRotation, setBallRotation] = useState(0);
  const [message, setMessage] = useState("");
  const wheelRef = useRef(null);

  const redNumbers = [
    1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
  ];
  const blackNumbers = [
    2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35,
  ];

  // Roulette wheel order (European layout)
  const wheelOrder = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5,
    24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
  ];

  const getNumberColor = (num) => {
    if (num === 0) return "green";
    return redNumbers.includes(num) ? "red" : "black";
  };

  const handleNumberSelect = (num) => {
    if (spinning) return;
    setSelectedNumbers((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
    setSelectedColor(null);
  };

  const handleColorSelect = (color) => {
    if (spinning) return;
    setSelectedColor(color);
    setSelectedNumbers([]);
  };

  const spin = () => {
    if (spinning) return;
    if (selectedNumbers.length === 0 && !selectedColor) {
      setMessage("Please place a bet!");
      return;
    }
    if (bet > balance) {
      setMessage("Insufficient balance!");
      return;
    }

    setSpinning(true);
    setMessage("");
    setBalance((prev) => prev - bet);

    const winningNumber = Math.floor(Math.random() * 37);
    const wheelPosition = wheelOrder.indexOf(winningNumber);

    // Calculate precise rotation
    const degreesPerSlot = 360 / 37;
    const extraSpins = 8; // More full rotations for drama
    const randomOffset = (Math.random() - 0.5) * 5; // Small random variation
    const targetRotation =
      extraSpins * 360 + wheelPosition * degreesPerSlot + randomOffset;

    // Add to existing rotation for continuous spinning
    const newRotation = rotation + targetRotation;
    setRotation(newRotation);

    // Ball spins opposite direction and faster initially
    const ballSpins = 12; // Ball does more spins
    const ballTarget =
      -(ballSpins * 360) - wheelPosition * degreesPerSlot - randomOffset;
    setBallRotation(ballRotation + ballTarget);

    setTimeout(() => {
      setResult(winningNumber);
      setSpinning(false);

      let won = false;
      let winAmount = 0;

      if (selectedNumbers.includes(winningNumber)) {
        won = true;
        winAmount = bet * 35;
      } else if (
        selectedColor &&
        getNumberColor(winningNumber) === selectedColor
      ) {
        won = true;
        winAmount = bet * 2;
      }

      if (won) {
        setBalance((prev) => prev + winAmount);
        setMessage(
          `🎉 You won $${winAmount}! Number: ${winningNumber} (${getNumberColor(
            winningNumber
          )})`
        );
      } else {
        setMessage(
          `❌ You lost! Number: ${winningNumber} (${getNumberColor(
            winningNumber
          )})`
        );
      }

      setSelectedNumbers([]);
      setSelectedColor(null);
    }, 5000);
  };

  const renderNumberGrid = () => {
    const grid = [];
    for (let i = 1; i <= 36; i++) {
      const color = getNumberColor(i);
      const isSelected = selectedNumbers.includes(i);
      grid.push(
        <button
          key={i}
          onClick={() => handleNumberSelect(i)}
          disabled={spinning}
          className={`w-12 h-12 rounded font-bold text-white transition-all ${
            color === "red"
              ? "bg-red-600 hover:bg-red-700"
              : "bg-gray-900 hover:bg-gray-800"
          } ${isSelected ? "ring-4 ring-yellow-400 scale-110" : ""} ${
            spinning ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          {i}
        </button>
      );
    }
    return grid;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-green-900 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-bold text-center text-yellow-400 mb-8 drop-shadow-lg">
          🎰 Roulette Casino
        </h1>

        <div className="bg-green-950 rounded-xl p-6 mb-8 border-4 border-yellow-600 shadow-2xl">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2 text-2xl font-bold text-yellow-400">
              <DollarSign size={32} />
              <span>Balance: ${balance}</span>
            </div>
            <div className="flex items-center gap-4">
              <label className="text-white font-semibold">Bet:</label>
              <input
                type="number"
                value={bet}
                onChange={(e) =>
                  setBet(Math.max(1, parseInt(e.target.value) || 1))
                }
                disabled={spinning}
                className="w-24 px-3 py-2 rounded bg-gray-800 text-white font-bold border-2 border-yellow-600"
                min="1"
              />
            </div>
          </div>

          {message && (
            <div
              className={`text-center text-xl font-bold p-3 rounded ${
                message.includes("won")
                  ? "bg-green-600 text-white"
                  : "bg-red-600 text-white"
              }`}
            >
              {message}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-green-950 rounded-xl p-6 border-4 border-yellow-600 shadow-2xl">
            <h2 className="text-2xl font-bold text-yellow-400 mb-4 text-center">
              Roulette Wheel
            </h2>
            <div className="flex justify-center items-center relative">
              <div className="relative w-80 h-80">
                {/* Outer rim */}
                <div className="absolute inset-0 rounded-full border-8 border-yellow-600 shadow-2xl bg-gradient-to-br from-yellow-700 to-yellow-900"></div>

                {/* Rotating wheel */}
                <div
                  ref={wheelRef}
                  className="absolute inset-4 rounded-full overflow-hidden shadow-inner"
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transition: spinning
                      ? "transform 5s cubic-bezier(0.17, 0.67, 0.12, 0.99)"
                      : "none",
                  }}
                >
                  {wheelOrder.map((num, index) => {
                    const angle = (index * 360) / 37;
                    const color = getNumberColor(num);
                    const bgColor =
                      color === "green"
                        ? "bg-green-600"
                        : color === "red"
                        ? "bg-red-600"
                        : "bg-gray-900";

                    return (
                      <div
                        key={index}
                        className={`absolute w-full h-full ${bgColor}`}
                        style={{
                          clipPath: `polygon(50% 50%, ${
                            50 + 50 * Math.cos(((angle - 90) * Math.PI) / 180)
                          }% ${
                            50 + 50 * Math.sin(((angle - 90) * Math.PI) / 180)
                          }%, ${
                            50 +
                            50 *
                              Math.cos(
                                ((angle + 360 / 37 - 90) * Math.PI) / 180
                              )
                          }% ${
                            50 +
                            50 *
                              Math.sin(
                                ((angle + 360 / 37 - 90) * Math.PI) / 180
                              )
                          }%)`,
                        }}
                      >
                        <div
                          className="absolute text-white font-bold text-sm"
                          style={{
                            top: "15%",
                            left: "50%",
                            transform: `translateX(-50%) rotate(${
                              angle + 360 / (37 * 2)
                            }deg)`,
                          }}
                        >
                          {num}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Center circle */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full border-4 border-white shadow-xl flex items-center justify-center">
                    <div className="text-2xl font-bold text-black">
                      {result !== null && !spinning ? result : "?"}
                    </div>
                  </div>
                </div>

                {/* Rolling Ball */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    transform: `rotate(${ballRotation}deg)`,
                    transition: spinning
                      ? "transform 5s cubic-bezier(0.17, 0.67, 0.12, 0.99)"
                      : "none",
                  }}
                >
                  <div
                    className="absolute w-4 h-4 bg-white rounded-full shadow-lg top-8 left-1/2 -translate-x-1/2 border-2 border-gray-300"
                    style={{
                      boxShadow:
                        "0 0 10px rgba(255,255,255,0.8), inset 0 -2px 4px rgba(0,0,0,0.3)",
                    }}
                  ></div>
                </div>

                {/* Pointer arrow */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-10">
                  <div className="w-0 h-0 border-l-8 border-r-8 border-b-16 border-l-transparent border-r-transparent border-b-yellow-400 drop-shadow-lg"></div>
                </div>
              </div>
            </div>
            <button
              onClick={spin}
              disabled={spinning}
              className={`w-full mt-6 py-4 rounded-lg font-bold text-2xl transition-all ${
                spinning
                  ? "bg-gray-600 cursor-not-allowed"
                  : "bg-yellow-600 hover:bg-yellow-500 active:scale-95 shadow-lg"
              } text-white`}
            >
              {spinning ? "SPINNING..." : "SPIN!"}
            </button>
          </div>

          <div className="bg-green-950 rounded-xl p-6 border-4 border-yellow-600 shadow-2xl">
            <h2 className="text-2xl font-bold text-yellow-400 mb-4 text-center">
              Place Your Bets
            </h2>

            <div className="mb-6">
              <h3 className="text-white font-semibold mb-2">
                Bet on Color (2x payout):
              </h3>
              <div className="flex gap-4">
                <button
                  onClick={() => handleColorSelect("red")}
                  disabled={spinning}
                  className={`flex-1 py-3 rounded-lg font-bold text-white transition-all ${
                    selectedColor === "red" ? "ring-4 ring-yellow-400" : ""
                  } ${
                    spinning
                      ? "opacity-50 cursor-not-allowed"
                      : "cursor-pointer"
                  } bg-red-600 hover:bg-red-700`}
                >
                  RED
                </button>
                <button
                  onClick={() => handleColorSelect("black")}
                  disabled={spinning}
                  className={`flex-1 py-3 rounded-lg font-bold text-white transition-all ${
                    selectedColor === "black" ? "ring-4 ring-yellow-400" : ""
                  } ${
                    spinning
                      ? "opacity-50 cursor-not-allowed"
                      : "cursor-pointer"
                  } bg-gray-900 hover:bg-gray-800`}
                >
                  BLACK
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-2">
                Bet on Numbers (35x payout):
              </h3>
              <div className="mb-2">
                <button
                  onClick={() => handleNumberSelect(0)}
                  disabled={spinning}
                  className={`w-full py-3 rounded-lg font-bold text-white transition-all mb-2 ${
                    selectedNumbers.includes(0) ? "ring-4 ring-yellow-400" : ""
                  } ${
                    spinning
                      ? "opacity-50 cursor-not-allowed"
                      : "cursor-pointer"
                  } bg-green-600 hover:bg-green-700`}
                >
                  0 (GREEN)
                </button>
              </div>
              <div className="grid grid-cols-6 gap-2">{renderNumberGrid()}</div>
            </div>
          </div>
        </div>

        <div className="text-center text-white text-sm opacity-75">
          <p>
            Click numbers or colors to place bets • Set your bet amount • Spin
            to win!
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;
