# ChangeQuery Project Website

ChangeQuery 论文展示网站。采用简洁的白底青绿色风格，支持中英文切换。

- 16 条真实案例及静音自动循环视频。
- 预测、参考答案及旋转框对照。
- 模型对比、结构化评估和组件消融的动态柱状图。
- 三组实验结果自动轮播，支持手动切换、暂停和展开数值表。
- 论文方法、DamageQuery 数据集概览及引用。

## 本地预览

```sh
python3 -m http.server 8765
```

打开 http://localhost:8765 。网站为纯静态页面，无需安装依赖或构建。

## 文件结构

- `index.html`：页面结构及作者信息。
- `styles.css`、`app.js`：页面样式、语言切换及案例交互。
- `results.css`、`results.js`：动态柱状图与结果轮播。
- `samples.js`：展示案例的预测与参考记录。
- `assets/`：网页使用的图像和视频素材。

静态网页文件位于仓库根目录，可用于 GitHub Pages。网站内不提供材料下载入口。

## Citation

```bibtex
@misc{sun2026changequeryadvancingremotesensing,
      title={ChangeQuery: Advancing Remote Sensing Change Analysis for Natural and Human-Induced Disasters from Visual Detection to Semantic Understanding},
      author={Dongwei Sun and Jing Yao and Kan Wei and Xiangyong Cao and Chen Wu and Zhenghui Zhao and Pedram Ghamisi and Jun Zhou and Jón Atli Benediktsson},
      year={2026},
      eprint={2604.22333},
      archivePrefix={arXiv},
      primaryClass={cs.CV},
      url={https://arxiv.org/abs/2604.22333},
}
```
