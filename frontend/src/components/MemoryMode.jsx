// components/MemoryMode.jsx - Travel Memories and Analytics
import React, { useState } from 'react';
import {
    TrendingUp, BarChart3, Heart, Share, Download, MapPin,
    Calendar, Camera, Star, Clock, Utensils, Palette,
    ArrowRight, Award, Zap, Globe
} from 'lucide-react';
import { useTravelContext } from '../context/TravelContext';

const MemoryMode = () => {
    const { memories, analytics, tripData } = useTravelContext();
    const [selectedView, setSelectedView] = useState('overview'); // overview, memories, insights, story
    const [selectedMemory, setSelectedMemory] = useState(null);

    const StatCard = ({ icon: Icon, value, label, color = "blue" }) => (
        <div className={`bg-gradient-to-br from-${color}-50 to-${color}-100 rounded-lg p-4 border border-${color}-200`}>
            <div className="flex items-center">
                <Icon className={`w-8 h-8 text-${color}-600 mr-3`} />
                <div>
                    <p className={`text-2xl font-bold text-${color}-800`}>{value}</p>
                    <p className={`text-sm text-${color}-600`}>{label}</p>
                </div>
            </div>
        </div>
    );

    const ProgressBar = ({ label, value, total, color = "blue" }) => (
        <div className="space-y-2">
            <div className="flex justify-between items-center">
                <span className="text-sm font-medium">{label}</span>
                <span className="text-sm text-gray-500">{value}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                    className={`bg-${color}-500 h-2 rounded-full transition-all duration-300`}
                    style={{ width: `${value}%` }}
                ></div>
            </div>
        </div>
    );

    const MemoryCard = ({ memory, onClick }) => (
        <div
            onClick={() => onClick(memory)}
            className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-all cursor-pointer p-4 group"
        >
            <div className="flex items-start space-x-3">
                <div className="text-3xl">{memory.photo}</div>
                <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {memory.location}
                    </h4>
                    <p className="text-sm text-gray-500 flex items-center mt-1">
                        <Clock className="w-3 h-3 mr-1" />
                        {memory.time} • {memory.date}
                    </p>
                    <p className="text-sm text-gray-700 italic mt-2 line-clamp-2">
                        "{memory.note}"
                    </p>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
            </div>
        </div>
    );

    const ViewTabs = () => (
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-6">
            {[
                { id: 'overview', label: '📊 Overview' },
                { id: 'memories', label: '📸 Memories' },
                { id: 'insights', label: '💡 Insights' },
                { id: 'story', label: '📖 Story' }
            ].map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setSelectedView(tab.id)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                        selectedView === tab.id
                            ? 'bg-white text-blue-700 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    );

    const OverviewView = () => (
        <div className="space-y-6">
            {/* Hero Stats */}
            <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl p-6 text-white">
                <h2 className="text-3xl font-bold mb-2">📒 Your Barcelona Adventure</h2>
                <p className="text-purple-100 mb-4">AI-generated travel memories and insights</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4 text-center">
                        <p className="text-3xl font-bold">{analytics.totalDistance}</p>
                        <p className="text-sm text-purple-100">Miles Walked</p>
                    </div>
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4 text-center">
                        <p className="text-3xl font-bold">{analytics.placesVisited}</p>
                        <p className="text-sm text-purple-100">Places Visited</p>
                    </div>
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4 text-center">
                        <p className="text-3xl font-bold">{analytics.photosTaken}</p>
                        <p className="text-sm text-purple-100">Photos Taken</p>
                    </div>
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4 text-center">
                        <p className="text-3xl font-bold">{tripData.duration}</p>
                        <p className="text-sm text-purple-100">Amazing Days</p>
                    </div>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <StatCard icon={MapPin} value="15km" label="Daily Avg Walking" color="green" />
                <StatCard icon={Utensils} value="18" label="Restaurants Tried" color="orange" />
                <StatCard icon={Camera} value="4.8" label="Photo Rating Avg" color="purple" />
                <StatCard icon={Award} value="12" label="Hidden Gems Found" color="yellow" />
            </div>

            {/* Activity Breakdown */}
            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold mb-4 flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                    How You Spent Your Time
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <ProgressBar label="Food & Dining" value={analytics.timeSpent.food} color="orange" />
                        <ProgressBar label="Museums & Culture" value={analytics.timeSpent.culture} color="purple" />
                        <ProgressBar label="Sightseeing & Walking" value={analytics.timeSpent.sightseeing} color="green" />
                        <ProgressBar label="Shopping & Leisure" value={analytics.timeSpent.shopping} color="blue" />
                    </div>
                    <div className="space-y-3">
                        <h4 className="font-semibold text-gray-700">🏆 Your Top Activities</h4>
                        {analytics.favorites.map((favorite, idx) => (
                            <div key={idx} className="bg-gray-50 rounded-lg p-3 border">
                                <p className="font-medium text-sm text-gray-800">{favorite.category}</p>
                                <p className="text-xs text-gray-600">
                                    {favorite.time && `${favorite.time} spent`}
                                    {favorite.count && `${favorite.count} locations`}
                                    {favorite.sites && `${favorite.sites} sites visited`}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Memories Preview */}
            <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold flex items-center">
                        <Camera className="w-5 h-5 mr-2 text-green-600" />
                        Recent Memory Highlights
                    </h3>
                    <button
                        onClick={() => setSelectedView('memories')}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                        View All →
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {memories.slice(0, 3).map((memory) => (
                        <MemoryCard key={memory.id} memory={memory} onClick={setSelectedMemory} />
                    ))}
                </div>
            </div>
        </div>
    );

    const MemoriesView = () => (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold">📸 All Your Memories</h3>
                <div className="flex gap-2">
                    <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                        <Download className="w-4 h-4 mr-2" />
                        Export
                    </button>
                    <button className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                        <Share className="w-4 h-4 mr-2" />
                        Share
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {memories.map((memory) => (
                    <MemoryCard key={memory.id} memory={memory} onClick={setSelectedMemory} />
                ))}
            </div>
        </div>
    );

    const InsightsView = () => (
        <div className="space-y-6">
            <h3 className="text-2xl font-bold">💡 Travel Insights & Patterns</h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h4 className="font-bold mb-4 flex items-center">
                        <Zap className="w-5 h-5 mr-2 text-yellow-500" />
                        Personal Travel Style
                    </h4>
                    <div className="space-y-4">
                        <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                            <h5 className="font-medium text-yellow-800">🍕 Foodie Explorer</h5>
                            <p className="text-sm text-yellow-700 mt-1">
                                You spent 40% of your time discovering local cuisine. Your palate leans toward authentic, traditional dishes.
                            </p>
                        </div>
                        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                            <h5 className="font-medium text-purple-800">🎨 Culture Enthusiast</h5>
                            <p className="text-sm text-purple-700 mt-1">
                                Museums and cultural sites were your second priority. You prefer interactive experiences over passive viewing.
                            </p>
                        </div>
                        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                            <h5 className="font-medium text-green-800">🚶 Urban Walker</h5>
                            <p className="text-sm text-green-700 mt-1">
                                You averaged 15km per day, preferring to explore neighborhoods on foot rather than using transport.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h4 className="font-bold mb-4 flex items-center">
                        <Globe className="w-5 h-5 mr-2 text-blue-500" />
                        Recommendations for You
                    </h4>
                    <div className="space-y-4">
                        <div className="border rounded-lg p-4">
                            <h5 className="font-medium text-gray-800">🇮🇹 Florence, Italy</h5>
                            <p className="text-sm text-gray-600 mt-1">
                                Renaissance art + Italian cuisine + walkable historic center. Perfect match for your interests!
                            </p>
                            <div className="flex items-center mt-2">
                                <Star className="w-4 h-4 text-yellow-400 mr-1" />
                                <span className="text-sm font-medium">98% compatibility</span>
                            </div>
                        </div>
                        <div className="border rounded-lg p-4">
                            <h5 className="font-medium text-gray-800">🇯🇵 Kyoto, Japan</h5>
                            <p className="text-sm text-gray-600 mt-1">
                                Traditional culture, incredible food scene, and temple walks align with your travel style.
                            </p>
                            <div className="flex items-center mt-2">
                                <Star className="w-4 h-4 text-yellow-400 mr-1" />
                                <span className="text-sm font-medium">94% compatibility</span>
                            </div>
                        </div>
                        <div className="border rounded-lg p-4">
                            <h5 className="font-medium text-gray-800">🇫🇷 Lyon, France</h5>
                            <p className="text-sm text-gray-600 mt-1">
                                World capital of gastronomy with rich cultural heritage. A foodie's paradise!
                            </p>
                            <div className="flex items-center mt-2">
                                <Star className="w-4 h-4 text-yellow-400 mr-1" />
                                <span className="text-sm font-medium">91% compatibility</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const StoryView = () => (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold">📖 Your Barcelona Story</h3>
                <div className="flex gap-2">
                    <button className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                        <Share className="w-4 h-4 mr-2" />
                        Share Story
                    </button>
                    <button className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700">
                        <Download className="w-4 h-4 mr-2" />
                        Download PDF
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
                    <h2 className="text-3xl font-bold mb-2">Dan's Barcelona Food & Art Adventure</h2>
                    <p className="text-blue-100">March 15-19, 2024 • 5 unforgettable days</p>
                </div>

                <div className="p-6 space-y-6">
                    <div className="prose max-w-none">
                        <h3 className="text-xl font-semibold text-gray-800 mb-3">A Journey Through Catalonia's Heart</h3>
                        <p className="text-gray-700 leading-relaxed mb-4">
                            Dan's Barcelona adventure was a perfect symphony of culinary exploration and cultural immersion.
                            Over five remarkable days, this journey revealed the soul of Catalonia through its most treasured
                            experiences: the architectural genius of Antoni Gaudí, the vibrant tapas culture of the Gothic Quarter,
                            and the artistic legacy that spans from Picasso to contemporary street art.
                        </p>

                        <h4 className="text-lg font-semibold text-gray-800 mb-2">The Gaudí Trail</h4>
                        <p className="text-gray-700 leading-relaxed mb-4">
                            The adventure began at the magnificent Sagrada Família, where Dan spent over two hours marveling
                            at the intricate façades and soaring spires. "Absolutely breathtaking architecture," he noted,
                            capturing dozens of photos from every conceivable angle. Park Güell followed, offering not just
                            Gaudí's whimsical designs but also panoramic sunset views over the city.
                        </p>

                        <h4 className="text-lg font-semibold text-gray-800 mb-2">Culinary Discoveries</h4>
                        <p className="text-gray-700 leading-relaxed mb-4">
                            Food became the true highlight of the journey. From the bustling La Boquería Market, where Dan
                            declared he found "the best jamón ibérico ever," to intimate tapas bars in El Born, each meal
                            was an adventure. The tradition of pan con tomate became a daily ritual, and late-night dinners
                            stretched well past 10 PM, embracing the Spanish lifestyle completely.
                        </p>

                        <h4 className="text-lg font-semibold text-gray-800 mb-2">Artistic Inspirations</h4>
                        <p className="text-gray-700 leading-relaxed mb-4">
                            The Picasso Museum provided intimate glimpses into the artist's Barcelona years, while MACBA
                            showcased contemporary works that sparked deep conversations with local artists. Street art
                            tours through the Gràcia neighborhood revealed a living, breathing canvas that changes daily.
                        </p>

                        <h4 className="text-lg font-semibold text-gray-800 mb-2">Hidden Gems & Local Connections</h4>
                        <p className="text-gray-700 leading-relaxed mb-4">
                            Beyond the famous landmarks, Dan discovered the city's secret corners: a quiet café in Plaça
                            Sant Felip Neri where he spent hours people-watching, a family-run vermutería where locals
                            shared stories over glasses of sweet vermouth, and rooftop terraces that offered private
                            moments with the city's skyline.
                        </p>

                        <div className="bg-blue-50 rounded-lg p-4 mt-6">
                            <h4 className="font-semibold text-blue-800 mb-2">Trip Highlights</h4>
                            <ul className="text-sm text-blue-700 space-y-1">
                                <li>• 46 miles walked across Barcelona's diverse neighborhoods</li>
                                <li>• 18 authentic restaurants and tapas bars experienced</li>
                                <li>• 8 Gaudí architectural masterpieces visited</li>
                                <li>• 127 photos capturing moments from dawn to midnight</li>
                                <li>• Countless conversations with locals in broken Spanish</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {/* Photo Timeline */}
            <div className="bg-white rounded-xl shadow-lg p-6">
                <h4 className="text-lg font-bold mb-4">📷 Memory Timeline</h4>
                <div className="space-y-4">
                    {memories.map((memory, idx) => (
                        <div key={memory.id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                            <div className="text-2xl">{memory.photo}</div>
                            <div className="flex-1">
                                <div className="flex items-center justify-between">
                                    <h5 className="font-medium">{memory.location}</h5>
                                    <span className="text-xs text-gray-500">{memory.date}</span>
                                </div>
                                <p className="text-sm text-gray-600 italic">"{memory.note}"</p>
                                <p className="text-xs text-gray-500 mt-1">{memory.time}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Next Adventure Teaser */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
                <h3 className="text-xl font-bold mb-3">🎯 Ready for Your Next Adventure?</h3>
                <p className="text-indigo-100 mb-4">
                    Based on your Barcelona experience, here are personalized recommendations for your next journey:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4">
                        <h4 className="font-bold mb-2">🇮🇹 Florence</h4>
                        <p className="text-sm text-indigo-100">Renaissance art meets Italian cuisine</p>
                        <button className="mt-2 bg-white text-indigo-600 px-3 py-1 rounded text-sm font-medium">
                            Plan Trip
                        </button>
                    </div>
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4">
                        <h4 className="font-bold mb-2">🇯🇵 Kyoto</h4>
                        <p className="text-sm text-indigo-100">Traditional culture & temple walks</p>
                        <button className="mt-2 bg-white text-indigo-600 px-3 py-1 rounded text-sm font-medium">
                            Plan Trip
                        </button>
                    </div>
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4">
                        <h4 className="font-bold mb-2">🇫🇷 Lyon</h4>
                        <p className="text-sm text-indigo-100">Gastronomic capital of the world</p>
                        <button className="mt-2 bg-white text-indigo-600 px-3 py-1 rounded text-sm font-medium">
                            Plan Trip
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <ViewTabs />

            {selectedView === 'overview' && <OverviewView />}
            {selectedView === 'memories' && <MemoriesView />}
            {selectedView === 'insights' && <InsightsView />}
            {selectedView === 'story' && <StoryView />}

            {/* Memory Detail Modal */}
            {selectedMemory && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-lg w-full p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold">{selectedMemory.location}</h3>
                            <button
                                onClick={() => setSelectedMemory(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="text-center mb-4">
                            <div className="text-6xl mb-3">{selectedMemory.photo}</div>
                            <p className="text-gray-600">
                                {selectedMemory.date} at {selectedMemory.time}
                            </p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-4 mb-4">
                            <p className="text-gray-700 italic">"{selectedMemory.note}"</p>
                        </div>
                        <div className="flex gap-2">
                            <button className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
                                <Share className="w-4 h-4 inline mr-2" />
                                Share
                            </button>
                            <button className="flex-1 bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700">
                                <MapPin className="w-4 h-4 inline mr-2" />
                                View on Map
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MemoryMode;