// Muestra sintetica C++ para namespaces, std::*, templates y constexpr.
#include <string>
#include <vector>

#define PALETTE_VERSION 7

namespace zed_carbon {

constexpr double kMinContrastAA = 4.5;

template <typename TMetric>
class ContrastReport {
 public:
  explicit ContrastReport(std::string label) : label_(std::move(label)) {}

  void add_sample(const TMetric& metric) {
    samples_.push_back(metric);
  }

  std::size_t count() const noexcept {
    return samples_.size();
  }

 private:
  std::string label_;
  std::vector<TMetric> samples_;
};

}  // namespace zed_carbon
